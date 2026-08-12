import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const runRoot = 'D:\\workspace\\BJ-studio\\output\\flatlay-pilot-20260805\\06-true-h1-clean';
const refsRoot = path.join(runRoot, 'references');
const manifestPath = path.join(runRoot, 'surface-cleanup-manifest.json');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const terminals = new Set(['success', 'fail', 'failed', 'error']);

const allJobs = [
  { id: 'T-6014', scale: '68', details: 'matte black mid-thigh puffer coat, broad horizontal chambers, hood down, X-box reinforced front pockets, circular sleeve patch' },
  { id: 'T-6016', scale: '72', details: 'pale light-sea-blue hip-length puffer, hood down, matching zipper, small black mountain Since 1999 chest mark, black inner cuffs' },
  { id: 'T-6029', scale: '72', details: 'cool very-light gray short puffer, hood down, black center and pocket zippers, circular gray sleeve patch, black inner cuffs' },
  { id: 'T-6037', scale: '72', details: 'pale sky-blue hip-length puffer, hood down, black center and pocket zippers, circular black sleeve patch, small black lower-hem tag' },
  { id: 'T-6065', scale: '68', details: 'vivid mineral-blue mid-thigh coat, detachable hood hanging down behind the stand collar, black hood lining, metal snaps, black chest mark and circular sleeve patch' },
  { id: 'T-6073', scale: '74', details: 'very pale crystal-blue short puffer, detachable hood down, high collar, shoulder tabs and silver snaps, concealed center closure, no chest or sleeve logo' },
  { id: 'T-6074', scale: '74', details: 'pale sky-blue short puffer, integrated hood down, tone-on-tone center and pocket zippers, circular sleeve patch' },
];

const args = Object.fromEntries(process.argv.slice(2).map(arg => {
  const [key, ...rest] = arg.replace(/^--/, '').split('=');
  return [key, rest.join('=') || 'true'];
}));
const ids = new Set((args.ids || allJobs.map(job => job.id).join(',')).split(','));
const jobs = allJobs.filter(job => ids.has(job.id));
if (!jobs.length) throw new Error('No matching jobs');

function mime(file) {
  const extension = path.extname(file).toLowerCase();
  return extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg';
}
async function imageInput(file, role, referenceView) {
  return { dataUrl: `data:${mime(file)};base64,${(await fs.readFile(file)).toString('base64')}`, fileName: path.basename(file), role, referenceView };
}
async function apiJson(method, url, body) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, {
        method,
        headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(300_000),
      });
      const payload = await response.json();
      if (!response.ok || !payload?.ok) throw new Error(payload?.message || `HTTP ${response.status}`);
      return payload.data;
    } catch (error) {
      lastError = error;
      if (attempt < 5) await sleep(1800 * attempt);
    }
  }
  throw lastError;
}
async function fetchChunk(url, start, end) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: 'follow', headers: { Range: `bytes=${start}-${end}`, Accept: 'image/png,image/jpeg,*/*', 'User-Agent': 'BJ-Studio/1.0 image-download' }, signal: AbortSignal.timeout(90_000) });
      if (!response.ok && response.status !== 206) throw new Error(`Download HTTP ${response.status}`);
      return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
    } catch (error) {
      lastError = error;
      if (attempt < 4) await sleep(1200 * attempt);
    }
  }
  throw lastError;
}
async function downloadRanged(url, stem) {
  const chunkSize = 512 * 1024;
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const match = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = match ? Number(match[2]) : first.buffer.length;
  const chunks = [first.buffer];
  let offset = first.buffer.length;
  while (offset < total) {
    const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1));
    chunks.push(next.buffer);
    offset += next.buffer.length;
  }
  const file = Buffer.concat(chunks, total);
  const meta = readImageDimensions(file);
  if (!meta?.width || !meta?.height) throw new Error('Unsupported output image');
  const output = `${stem}.${meta.format === 'jpeg' ? 'jpg' : meta.format}`;
  await fs.writeFile(output, file);
  return { file: output, width: meta.width, height: meta.height, format: meta.format, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') };
}

function cleanupPrompt(job) {
  return `Use case: product-mockup. Perform a SURFACE-ONLY professional retouch on ${job.id}. This is not a redesign and not a new garment generation.\n\nReference responsibilities are strict:\nImage 1 is the approved complete H1 garment and the UNIQUE STRUCTURE MASTER. Preserve its exact pixel-level composition, scale, silhouette, hood-down shape, collar, body length, sleeve outline, baffle count and positions, seam lines, zipper or placket, pockets, patches, logos, labels, cuffs, hem and all hardware. The hood must remain attached and DOWN behind the neck and shoulders exactly as in Image 1. Never raise it. The only defect in Image 1 is its irregular cloudy/marbled surface shading; do not copy that defect.\nImage 2 is a clean Nano Pro camera/material direction. Extract ONLY its clean, evenly dyed nylon response and restrained studio lighting. Ignore all structure, hood, pockets, logos, closures, proportions and composition from Image 2.\nImages 3 and 4 are real photographed shell crops and are the highest truth for clean nylon surface, even dye, fine material character, seam compression and small natural folds.\n\nExact product remains unchanged: ${job.details}.\n\nRequired retouch: remove every low-frequency cloudy patch, dirty gray cast, watercolor bloom, powdery marbling, blotchy AI shading, repeated noise and uneven dye from all large shell panels. Replace them with clean, new, evenly dyed high-density lightweight nylon taffeta. At normal product-view scale, each baffle must read as a single uniform base color. Keep only (a) one broad smooth physically continuous light gradient across the whole garment, (b) narrow shadows immediately beside quilting seams, and (c) a few short seam-controlled micro-folds. Do not introduce random tonal islands inside a panel. No suede, chalk, wax, plastic, metallic or wet gloss. Highlights must be restrained and broad.\n\nPreserve rounded down loft and clearly depressed quilting lines without changing their locations. Keep pure seamless #FFFFFF background and the existing centered straight-on framing. Garment only; no person, mannequin, hanger, props, text additions or watermark. Before output, compare against Image 1 and ensure that only surface cleanliness and physically coherent light response changed.`;
}

let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
catch { manifest = { provider: 'Kie.ai', workflow: 'true H1 plus Nano Pro surface-only cleanup', startedAt: new Date().toISOString(), jobs: [] }; }
async function save() { await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8'); }

async function runJob(job) {
  let record = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'nano-surface-clean');
  if (record && args.retry === 'true' && ['fail', 'failed', 'error'].includes(record.state)) record = null;
  const outputDir = path.join(runRoot, job.id, 'nano-surface-clean');
  await fs.mkdir(outputDir, { recursive: true });
  const prompt = cleanupPrompt(job);
  const promptFile = path.join(outputDir, 'prompt.txt');
  await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');
  if (!record?.taskId) {
    const refDir = path.join(refsRoot, job.id);
    const images = await Promise.all([
      imageInput(path.join(runRoot, job.id, 'gpt', 'result.png'), 'product', 'front'),
      imageInput(path.join(runRoot, job.id, 'nano', 'material-direction-gpt-input.jpg'), 'material', 'detail'),
      imageInput(path.join(refDir, '03-real-material-front.jpg'), 'material', 'detail'),
      imageInput(path.join(refDir, '04-real-material-seam.jpg'), 'material', 'detail'),
    ]);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white', view: 'front', productName: `${job.id} H1 surface-only cleanup`, sku: `${job.id}-h1-surface-clean`,
      model: 'nano-banana-pro', resolution: '4K', aspectRatio: '3:4', outputFormat: 'png', garmentStructure: 'hooded', garmentVolume: 'reference', whiteSubjectScale: job.scale,
      prompt, images,
    });
    record = { id: job.id, stage: 'nano-surface-clean', taskId: created.taskId, model: created.model, resolution: created.resolution, aspectRatio: created.aspectRatio, promptFile, state: 'submitted', submittedAt: new Date().toISOString() };
    manifest.jobs.push(record);
    await save();
    console.log(`SUBMIT ${job.id} ${record.taskId}`);
  }
  while (!terminals.has(record.state)) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    Object.assign(record, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
    console.log(`POLL ${job.id} ${record.state}`);
    await save();
  }
  if (record.state === 'success' && !record.output) {
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    const url = status.resultUrls?.[0];
    if (!url) throw new Error(`${job.id} missing output URL`);
    record.output = await downloadRanged(url, path.join(outputDir, 'result'));
    record.finishedAt = new Date().toISOString();
    await save();
  }
  if (record.state !== 'success') throw new Error(`${job.id} failed: ${record.failMsg}`);
  return record;
}

const results = await Promise.allSettled(jobs.map(runJob));
manifest.updatedAt = new Date().toISOString();
await save();
const failures = results.filter(result => result.status === 'rejected');
for (const failure of failures) console.error(failure.reason?.stack || failure.reason);
console.log(`DONE success=${results.length - failures.length}/${results.length}`);
if (failures.length) process.exitCode = 1;
