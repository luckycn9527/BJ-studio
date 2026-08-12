import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const root = 'D:\\workspace\\BJ-studio\\output\\flatlay-pilot-20260805';
const runRoot = path.join(root, '05-hood-down-h1');
const refsRoot = path.join(runRoot, 'references');
const promptsRoot = path.join(runRoot, 'prompts');
const manifestPath = path.join(runRoot, 'manifest.json');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const terminals = new Set(['success', 'fail', 'failed', 'error']);

const jobs = [
  {
    id: 'T-6014', styleFolder: '（T-6014）X2602418040FWXT', colorFolder: '黑色', scale: '68',
    input: path.join(root, '02-results', '（T-6014）X2602418040FWXT', '黑色', '正面静物白底_4K.png'),
    hoodRefs: [path.join(refsRoot, 'T-6014', 'hood-down-01.jpg'), path.join(refsRoot, 'T-6014', 'hood-down-02.jpg')],
    details: 'matte black mid-thigh puffer coat; broad horizontal chambers; attached padded hood falls behind the neck and shoulders; black lining; black center zipper; two rectangular front pockets with X-box reinforcement; circular sleeve patch; clean chest without a logo; straight long hem',
  },
  {
    id: 'T-6016', styleFolder: '（T-6016）X2602419238FWXT', colorFolder: '浅海蓝', scale: '72',
    input: path.join(root, '02-results', '（T-6016）X2602419238FWXT', '浅海蓝', '正面静物白底_4K.png'),
    hoodRefs: [path.join(refsRoot, 'T-6016', 'hood-down-01.jpg'), path.join(refsRoot, 'T-6016', 'hood-down-02.jpg')],
    details: 'very pale light-sea-blue hip-length puffer; broad horizontal chambers; attached padded hood falls behind the neck and shoulders; matching pale lining and center zipper; small black mountain Since 1999 chest mark; two front patch-welt pockets; black inner cuffs; no circular sleeve patch',
  },
  {
    id: 'T-6029', styleFolder: '（T-6029）X260247818FWXT', colorFolder: '灰色', scale: '72',
    input: path.join(root, '02-results', '（T-6029）X260247818FWXT', '灰色', '正面静物白底_4K.png'),
    hoodRefs: [path.join(refsRoot, 'T-6029', 'hood-down-01.jpg'), path.join(refsRoot, 'T-6029', 'hood-down-02.jpg')],
    details: 'cool very-light gray short technical puffer; attached padded hood falls behind the high collar; black center zipper and two vertical black pocket zippers; circular gray sleeve patch; black inner cuffs; flatter technical down volume; clean chest',
  },
  {
    id: 'T-6037', styleFolder: '（T-6037）X2602420042FT', colorFolder: '天青蓝', scale: '72',
    input: path.join(root, '02-results', '（T-6037）X2602420042FT', '天青蓝', '正面静物白底_4K.png'),
    hoodRefs: [path.join(refsRoot, 'T-6037', 'hood-down-01.jpg'), path.join(refsRoot, 'T-6037', 'hood-down-02.jpg')],
    details: 'pale sky-blue hip-length puffer; broad horizontal chambers; attached padded hood falls behind the high collar with matching blue lining; black center zipper and black vertical pocket zippers; circular black sleeve patch; small black woven tag near lower hem; clean chest',
  },
  {
    id: 'T-6065', styleFolder: '（T-6065）X2602419244FWXT', colorFolder: '矿蓝色', scale: '68',
    input: path.join(root, '02-results', '（T-6065）X2602419244FWXT', '矿蓝色', '正面静物白底_4K.png'),
    hoodRefs: [path.join(refsRoot, 'T-6065', 'hood-down-01.jpg')],
    details: 'vivid mineral blue mid-thigh coat; high padded stand collar; detachable hood remains attached but falls behind the collar; black hood lining; warm-metal snaps; black mountain Since 1999 chest mark; circular sleeve patch; front welt pockets; black inner cuffs',
  },
  {
    id: 'T-6073', styleFolder: '（T-6073）X2602420038FT', colorFolder: '晶蓝色', scale: '74',
    input: path.join(root, '02-results', '（T-6073）X2602420038FT', '晶蓝色', '正面静物白底_4K.png'),
    hoodRefs: [path.join(refsRoot, 'T-6073', 'hood-down-01.jpg'), path.join(refsRoot, 'T-6073', 'hood-down-02.jpg')],
    details: 'very pale crystal-blue short puffer; tall padded stand collar; detachable hood remains attached and hangs naturally behind the shoulders; real shoulder attachment tabs and silver snaps; concealed center closure; simple angled welt pockets; no chest logo and no sleeve patch',
  },
  {
    id: 'T-6074', styleFolder: '（T-6074）X2602420040FT', colorFolder: '天青蓝', scale: '74',
    input: path.join(root, '02-results', '（T-6074）X2602420040FT', '天青蓝', '正面静物白底_4K.png'),
    hoodRefs: [path.join(refsRoot, 'T-6074', 'hood-down-01.jpg'), path.join(refsRoot, 'T-6074', 'hood-down-02.jpg')],
    details: 'pale sky-blue short puffer; integrated padded hood falls naturally behind the high collar; same-color hood lining; tone-on-tone center and pocket zippers; circular sleeve patch; rounded broad down chambers',
  },
];

function mime(file) { return path.extname(file).toLowerCase() === '.png' ? 'image/png' : 'image/jpeg'; }
async function imageInput(file, role, view) {
  return { dataUrl: `data:${mime(file)};base64,${(await fs.readFile(file)).toString('base64')}`, fileName: path.basename(file), role, referenceView: view };
}
async function apiJson(method, url, body) {
  let error;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(300_000) });
      const payload = await response.json();
      if (!response.ok || !payload?.ok) throw new Error(payload?.message || `HTTP ${response.status}`);
      return payload.data;
    } catch (caught) { error = caught; if (attempt < 5) await sleep(1800 * attempt); }
  }
  throw error;
}
async function fetchChunk(url, start, end) {
  const response = await fetch(url, { redirect: 'follow', headers: { Range: `bytes=${start}-${end}`, Accept: 'image/png,image/jpeg,*/*', 'User-Agent': 'BJ-Studio/1.0 image-download' }, signal: AbortSignal.timeout(90_000) });
  if (!response.ok && response.status !== 206) throw new Error(`Download HTTP ${response.status}`);
  return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
}
async function downloadRanged(url, stem) {
  const chunkSize = 512 * 1024;
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const match = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = match ? Number(match[2]) : first.buffer.length;
  const chunks = [first.buffer]; let offset = first.buffer.length;
  while (offset < total) { const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1)); chunks.push(next.buffer); offset += next.buffer.length; }
  const file = Buffer.concat(chunks, total); const meta = readImageDimensions(file);
  if (!meta?.width || !meta?.height) throw new Error('Unsupported output image');
  const output = `${stem}.${meta.format === 'jpeg' ? 'jpg' : meta.format}`;
  await fs.writeFile(output, file);
  return { file: output, width: meta.width, height: meta.height, format: meta.format, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') };
}
async function save() { await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8'); }
function nanoPrompt(job) {
  return `Create one exact garment-only front product image. Image 1 is the approved product reference for color, proportions, quilting, pockets, closures, logos and material. The remaining images show the only required construction change: the hood is attached but DOWN, hanging naturally behind the neck and shoulders. Do not show an upright hood opening above the collar. The front must show the real padded stand collar. Preserve exactly: ${job.details}. Centered straight-on front, fully visible, closed and symmetrical, pure #FFFFFF seamless background. Authentic rounded down loft with compressed quilting seams, realistic low-sheen nylon, restrained highlights. No wearer, mannequin, hanger, body parts, props, extra text, watermark or floor line.`;
}
function gptPrompt(job) {
  return `Use the reference as the exact ${job.id} product and perform a restrained H1 final recovery. Keep the hood ATTACHED BUT DOWN behind the neck and shoulders; never raise it above the collar and do not create a large hood opening. Preserve exactly: ${job.details}. Keep the same color, silhouette, length, baffle geometry, pockets, closures, trims and marks. Front closed, centered and symmetrical. Restore realistic high-density low-sheen nylon with fine textile grain, subtle natural tension, rounded down volume and clear seam compression; restrained broad highlights, no waxy clouding, plastic gloss or metallic glare. Soft 45-degree large key light, weak rear rim, very soft fill and subtle lower reflector. Pure seamless #FFFFFF background. Garment only, no wearer, mannequin, hanger, body parts, props, added text or watermark.`;
}
function cleanPrompt(job) {
  return `Use case: precise-object-edit. The reference is the approved exact ${job.id} H1 product image. Perform a SURFACE-ONLY CLEANING correction. Change no construction or geometry. Preserve pixel-close: ${job.details}; hood attached and down behind the collar; silhouette, length, baffle count and spacing, quilting seams, collar, sleeves, cuffs, hem, zipper, placket, pockets, snaps, patches, logos, labels, base color, framing and pure-white background. Remove every low-frequency cloudy patch, gray blotch, dirty stain, watercolor bloom, chalky marbling, washed-vintage effect, suede-like mottling and uneven artificial discoloration from the shell. The shell must look new, clean and evenly dyed in the same original color. Keep only extremely fine, subtle high-density nylon grain; smooth broad tonal transitions from the studio light; realistic rounded down volume and narrow seam-compression shadows. Do not flatten the quilting. Highlights must be restrained, soft and continuous, never speckled, waxy, plastic, metallic or wet. Keep the existing 45-degree soft key, weak rim, very soft fill and subtle lower reflector. Garment only. No redesign, no added details, no removed details, no text changes, no wearer, mannequin, hanger, props or watermark.`;
}

await Promise.all([runRoot, promptsRoot].map(dir => fs.mkdir(dir, { recursive: true })));
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch { manifest = { provider: 'Kie.ai', workflow: 'H1 Nano Pro -> GPT Image 2', startedAt: new Date().toISOString(), jobs: [] }; }

async function runStage(job, stage) {
  let record = manifest.jobs.find(item => item.id === job.id && item.stage === stage);
  const outputDir = path.join(runRoot, job.id, stage);
  await fs.mkdir(outputDir, { recursive: true });
  const prompt = stage === 'nano' ? nanoPrompt(job) : stage === 'gpt' ? gptPrompt(job) : cleanPrompt(job);
  const promptFile = path.join(promptsRoot, `${job.id}-${stage}.txt`);
  await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');
  if (!record?.taskId) {
    const model = stage === 'nano' ? 'nano-banana-pro' : 'gpt-image-2-image-to-image';
    const nanoOutput = manifest.jobs.find(item => item.id === job.id && item.stage === 'nano')?.output?.file;
    const optimizedNanoInput = nanoOutput ? path.join(path.dirname(nanoOutput), 'result-gpt-input.jpg') : '';
    const surfaceInput = path.join(runRoot, 'surface-inputs', `${job.id}.jpg`);
    const source = stage === 'nano' ? job.input : stage === 'gpt' ? optimizedNanoInput : surfaceInput;
    if (!source) throw new Error(`${job.id} missing ${stage} source`);
    const images = [await imageInput(source, 'product', 'front')];
    if (stage === 'nano') for (const ref of job.hoodRefs) images.push(await imageInput(ref, 'construction', 'detail'));
    const created = await apiJson('POST', `${api}/tasks`, { mode: 'white', view: 'front', productName: `${job.id} hood-down H1 ${stage}`, sku: `${job.id}-hood-down-${stage}`, model, resolution: '4K', aspectRatio: '3:4', outputFormat: 'png', garmentStructure: 'hooded', garmentVolume: 'reference', whiteSubjectScale: job.scale, prompt, images });
    record = { id: job.id, styleFolder: job.styleFolder, colorFolder: job.colorFolder, stage, taskId: created.taskId, model: created.model, resolution: created.resolution, aspectRatio: created.aspectRatio, promptFile, source, state: 'submitted', submittedAt: new Date().toISOString() };
    manifest.jobs.push(record); await save(); console.log(`SUBMIT ${job.id} ${stage} ${record.taskId}`);
  }
  while (!terminals.has(record.state)) {
    await sleep(12_000); const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    Object.assign(record, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
    console.log(`POLL ${job.id} ${stage} ${record.state}`); await save();
  }
  if (record.state === 'success' && !record.output) {
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`); const url = status.resultUrls?.[0];
    if (!url) throw new Error(`${job.id} ${stage} missing output URL`);
    record.output = await downloadRanged(url, path.join(outputDir, 'result')); record.finishedAt = new Date().toISOString(); await save();
  }
  if (record.state !== 'success') throw new Error(`${job.id} ${stage} failed: ${record.failMsg}`);
  return record;
}

await Promise.all(jobs.map(job => runStage(job, 'nano')));
await Promise.all(jobs.map(job => runStage(job, 'gpt')));
await Promise.all(jobs.map(job => runStage(job, 'clean')));
manifest.finishedAt = new Date().toISOString(); await save();
console.log(`DONE clean=${manifest.jobs.filter(item => item.stage === 'clean' && item.state === 'success').length}/7`);
