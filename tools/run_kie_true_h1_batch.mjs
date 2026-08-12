import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const root = 'D:\\workspace\\BJ-studio\\output\\flatlay-pilot-20260805';
const runRoot = path.join(root, '06-true-h1-clean');
const refsRoot = path.join(runRoot, 'references');
const promptsRoot = path.join(runRoot, 'prompts');
const manifestPath = path.join(runRoot, 'manifest.json');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const terminals = new Set(['success', 'fail', 'failed', 'error']);

const allJobs = [
  { id: 'T-6014', styleFolder: '（T-6014）X2602418040FWXT', colorFolder: '黑色', scale: '68', details: 'matte black mid-thigh puffer coat; broad horizontal chambers; attached padded hood falls behind the neck and shoulders; black lining; black center zipper; two rectangular front pockets with X-box reinforcement; circular sleeve patch; clean chest without a logo; straight long hem' },
  { id: 'T-6016', styleFolder: '（T-6016）X2602419238FWXT', colorFolder: '浅海蓝', scale: '72', details: 'pale light-sea-blue hip-length puffer; broad horizontal chambers; attached padded hood falls behind the neck and shoulders; matching pale lining and center zipper; small black mountain and Since 1999 chest mark; two front vertical zip pockets; black inner cuffs; no circular sleeve patch' },
  { id: 'T-6029', styleFolder: '（T-6029）X260247818FWXT', colorFolder: '灰色', scale: '72', details: 'cool very-light gray short technical puffer; attached padded hood falls behind the high collar; black center zipper and two vertical black pocket zippers; circular gray sleeve patch; black inner cuffs; controlled technical down volume; clean chest' },
  { id: 'T-6037', styleFolder: '（T-6037）X2602420042FT', colorFolder: '天青蓝', scale: '72', details: 'pale sky-blue hip-length puffer; broad horizontal chambers; attached padded hood falls behind the high collar with matching blue lining; black center zipper and black vertical pocket zippers; circular black sleeve patch; small black woven tag near lower hem; clean chest' },
  { id: 'T-6065', styleFolder: '（T-6065）X2602419244FWXT', colorFolder: '矿蓝色', scale: '68', details: 'vivid mineral blue mid-thigh coat; high padded stand collar; detachable hood remains attached but hangs behind the collar; black hood lining; warm-metal snaps; black mountain and Since 1999 chest mark; circular sleeve patch; front welt pockets; black inner cuffs' },
  { id: 'T-6073', styleFolder: '（T-6073）X2602420038FT', colorFolder: '晶蓝色', scale: '74', details: 'very pale crystal-blue short puffer; tall padded stand collar; detachable hood remains attached and hangs naturally behind the shoulders; shoulder attachment tabs and silver snaps; concealed center closure; simple angled welt pockets; no chest logo and no sleeve patch' },
  { id: 'T-6074', styleFolder: '（T-6074）X2602420040FT', colorFolder: '天青蓝', scale: '74', details: 'pale sky-blue short puffer; integrated padded hood falls naturally behind the high collar; same-color hood lining; tone-on-tone center and pocket zippers; circular sleeve patch; rounded broad down chambers' },
];

const args = Object.fromEntries(process.argv.slice(2).map(arg => {
  const [key, ...rest] = arg.replace(/^--/, '').split('=');
  return [key, rest.join('=') || 'true'];
}));
const ids = new Set((args.ids || allJobs.map(job => job.id).join(',')).split(','));
const stage = args.stage || 'nano';
const jobs = allJobs.filter(job => ids.has(job.id));
if (!['nano', 'gpt', 'gpt-blueprint'].includes(stage)) throw new Error(`Unsupported stage: ${stage}`);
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

function nanoPrompt(job) {
  return `Use case: product-mockup. Create one intermediate high-end front product image for ${job.id}, used only as a realistic material-and-camera direction reference.\n\nInput responsibility is strict and isolated:\nImage 1 is a STRUCTURE-ONLY scaffold. Preserve its front composition, scale, silhouette, body length, baffle count and spacing, closures, pockets, trims, logos and the hood-down construction. Completely ignore its surface texture, cloudy gray patches, tonal marbling, artificial grain and color contamination.\nImage 2 is the original real front product photo and is the primary truth for exact shell color, branding, zipper, pockets and construction.\nImages 3 and 4 are real photographed shell-material crops and are the highest truth for clean nylon surface, even dye, sheen, seam compression and natural micro-folds.\nImages 5 and 6 are original product views for side thickness, hood attachment and construction verification only.\n\nExact product: ${job.details}. The hood must remain attached but DOWN behind the neck and shoulders, never standing upright above the collar. Reconstruct the garment without a wearer, mannequin or hanger.\n\nMaterial target: new, clean, evenly dyed high-density lightweight nylon taffeta. Large panels must have uniform base color with only smooth physically continuous illumination gradients. Extremely subtle weave may be visible only at close inspection. Keep a few short irregular micro-folds controlled by seams and tension. Preserve rounded down loft and narrow depressed quilting seams. Absolutely no low-frequency cloudy patches, dirty gray stains, watercolor blooms, chalky marbling, suede mottling, vintage wash, repeated noise, speckling, wax, plastic or metallic glare.\n\nCentered straight-on front, fully visible, closed and symmetrical. Pure #FFFFFF seamless background. Soft broad 45-degree key, very soft opposite fill, weak rear rim and subtle lower reflector. Restrained continuous highlights. No person, body parts, props, floor line, added text or watermark.`;
}

function gptPrompt(job) {
  return `Use case: product-mockup. Execute the complete H1 structure-master plus real-material recovery for ${job.id}.\n\nInput responsibility must remain completely isolated:\nImage 1 is the UNIQUE STRUCTURE MASTER. It alone determines final front composition, subject scale, position, silhouette, hood-down shape, collar, body length, shoulder width, sleeve shape, zipper or placket, baffle count and placement, pocket geometry, trims, logos, labels, cuffs and hem. Preserve those structures exactly. Do not copy any surface texture, gray blotches, cloudy shading, artificial grain, waxiness or color contamination from Image 1.\nImage 2 is the Nano Pro material-and-real-camera direction. Extract only its natural nylon reflectance, subtle seam-controlled micro-folds, down depth and photographic realism. Do not inherit its construction errors, color shifts, blotches, uneven dye, composition or details.\nImages 3 and 4 are REAL PHOTOGRAPHED MATERIAL CROPS and are the HIGHEST FACTUAL AUTHORITY for the final shell surface. Their clean even dye, restrained sheen, fine nylon character, real seam compression and natural folds override any generated-image texture.\nImage 5 is the original real front product photo and is the highest authority for exact base color, branding, closures, pockets and trims. Image 6 is an original product view used only to verify hood attachment, side thickness and construction.\n\nExact product: ${job.details}. The hood must be attached but DOWN behind the neck and shoulders, never raised upright above the collar and never forming a large opening above it.\n\nFinal surface target: brand-new, clean and evenly dyed high-density lightweight nylon taffeta. Every large panel must remain visually clean and uniform. Allow only broad, smooth, physically continuous tonal transitions caused by the studio lights, plus narrow shadows at quilting seams and a few short seam-driven micro-folds. At normal product-view scale the surface must not show visible grain or noise; extremely fine textile structure may appear only when enlarged. Remove and prohibit every irregular low-frequency cloud, gray or blue stain, watercolor bloom, chalky haze, marble pattern, suede-like mottling, dirty patch, faded vintage wash, repeated texture, excessive sharpening and plastic or wet gloss.\n\nPreserve Image 1's accepted loft and quilting relief: broad softly rounded chamber centers and narrow visibly depressed stitch channels. Do not flatten, merge, enlarge or move any down chamber.\n\nLighting: a very large soft area key 45 degrees front-side; opposite extremely soft low fill; weak neutral rear-side rim at 30 to 60 percent below the key; subtle lower reflector. Highlights are restrained, wide, continuous and low contrast. No hard hotspots. Pure seamless #FFFFFF background with only a minimal soft contact shadow.\n\nOutput one complete straight-on front garment, closed, centered and symmetrical. No wearer, mannequin, hanger, support, body parts, props, extra text, changed logo or watermark.`;
}

function blueprintPrompt(job) {
  return `Use case: product-mockup. Execute the complete H1 recovery for ${job.id} from a MATERIAL-FREE STRUCTURE BLUEPRINT plus real material evidence.\n\nInput responsibility must remain completely isolated:\nImage 1 is the UNIQUE MATERIAL-FREE STRUCTURE BLUEPRINT. It alone determines the final straight-on composition, subject scale and position, silhouette, hood-down outline, collar, body length, shoulder width, sleeve shape, baffle count and placement, zipper or placket, pocket geometry, patches, logos, labels, cuffs, hem and hardware. Its flat neutral gray fill is deliberately non-photographic and contains no fabric or lighting information. Preserve its geometry exactly, but never render gray blueprint paper, line-art, pencil texture or gray fill in the result.\nImage 2 is the Nano Pro material-and-real-camera direction. Extract only its clean even nylon reflectance, subtle seam-controlled micro-folds, down depth and professional photography. Do not inherit its hood, collar, pockets, logos, closures, proportions, composition, labels or any other construction.\nImages 3 and 4 are REAL PHOTOGRAPHED MATERIAL CROPS and are the HIGHEST FACTUAL AUTHORITY for the shell: clean even dye, restrained sheen, fine high-density nylon character, narrow seam compression and natural small folds.\nImage 5 is the original real front product photo and is the highest authority for exact base color, branding, closures, pockets and trims. Image 6 is an original product view used only to verify real construction and side thickness; do not include the wearer or pose.\n\nExact product: ${job.details}. The hood must be attached but DOWN behind the neck and shoulders in the exact low outline of Image 1, never raised upright above the collar and never forming a large opening above it.\n\nFinal surface target: brand-new, clean and evenly dyed high-density lightweight nylon taffeta. Every large baffle must read as a single uniform base color. Permit only one broad smooth physically continuous studio-light transition across the whole garment, narrow shadows immediately beside quilting seams and a few short seam-driven micro-folds. Absolutely no low-frequency cloudy patches, dirty gray stains, watercolor blooms, powdery marbling, random tonal islands, repeated noise, suede mottling, chalk, wax, plastic, metallic or wet gloss. At normal product-view scale the surface must not show visible grain. Preserve rounded down loft with clearly depressed quilting lines without moving or resizing them.\n\nLighting: large soft 45-degree front-side key, very soft weak opposite fill, weak rear rim and subtle lower reflector. Restrained broad highlights, no bright glare. Pure seamless #FFFFFF background with no horizon. Garment only, centered, closed and symmetrical; no person, mannequin, hanger, body parts, props, added text or watermark. Before output, verify that all structure follows Image 1 and all surface appearance follows Images 2-4.`;
}

async function stageImages(job) {
  const refDir = path.join(refsRoot, job.id);
  if (stage === 'nano') {
    return Promise.all([
      imageInput(path.join(refDir, '01-structure-only.jpg'), 'product', 'front'),
      imageInput(path.join(refDir, '02-original-front.jpg'), 'product', 'front'),
      imageInput(path.join(refDir, '03-real-material-front.jpg'), 'material', 'detail'),
      imageInput(path.join(refDir, '04-real-material-seam.jpg'), 'material', 'detail'),
      imageInput(path.join(refDir, '05-original-secondary.jpg'), 'product', 'left'),
      imageInput(path.join(refDir, '06-original-back.jpg'), 'product', 'back'),
    ]);
  }
  return Promise.all([
    imageInput(path.join(refDir, stage === 'gpt-blueprint' ? '00-structure-blueprint.jpg' : '01-structure-only.jpg'), 'product', 'front'),
    imageInput(path.join(runRoot, job.id, 'nano', 'material-direction-gpt-input.jpg'), 'material', 'detail'),
    imageInput(path.join(refDir, '03-real-material-front.jpg'), 'material', 'detail'),
    imageInput(path.join(refDir, '04-real-material-seam.jpg'), 'material', 'detail'),
    imageInput(path.join(refDir, '02-original-front.jpg'), 'product', 'front'),
    imageInput(path.join(refDir, '05-original-secondary.jpg'), 'construction', 'detail'),
  ]);
}

await Promise.all([runRoot, promptsRoot].map(directory => fs.mkdir(directory, { recursive: true })));
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
catch { manifest = { provider: 'Kie.ai', workflow: 'true H1: Nano material direction -> GPT structure recovery with real material crops', startedAt: new Date().toISOString(), jobs: [] }; }
async function save() { await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8'); }

async function runJob(job) {
  let record = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === stage);
  if (record && args.retry === 'true' && ['fail', 'failed', 'error'].includes(record.state)) record = null;
  const outputDir = path.join(runRoot, job.id, stage);
  await fs.mkdir(outputDir, { recursive: true });
  const prompt = stage === 'nano' ? nanoPrompt(job) : stage === 'gpt-blueprint' ? blueprintPrompt(job) : gptPrompt(job);
  const promptFile = path.join(promptsRoot, `${job.id}-${stage}.txt`);
  await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');
  if (!record?.taskId) {
    const model = stage === 'nano' ? 'nano-banana-pro' : 'gpt-image-2-image-to-image';
    const images = await stageImages(job);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white', view: 'front', productName: `${job.id} true H1 ${stage}`, sku: `${job.id}-true-h1-${stage}`,
      model, resolution: '4K', aspectRatio: '3:4', outputFormat: 'png', garmentStructure: 'hooded', garmentVolume: 'reference', whiteSubjectScale: job.scale,
      prompt, images,
    });
    record = { id: job.id, styleFolder: job.styleFolder, colorFolder: job.colorFolder, stage, taskId: created.taskId, model: created.model, resolution: created.resolution, aspectRatio: created.aspectRatio, promptFile, state: 'submitted', submittedAt: new Date().toISOString() };
    manifest.jobs.push(record);
    await save();
    console.log(`SUBMIT ${job.id} ${stage} ${record.taskId}`);
  }
  while (!terminals.has(record.state)) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    Object.assign(record, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
    console.log(`POLL ${job.id} ${stage} ${record.state}`);
    await save();
  }
  if (record.state === 'success' && !record.output) {
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    const url = status.resultUrls?.[0];
    if (!url) throw new Error(`${job.id} ${stage} missing output URL`);
    record.output = await downloadRanged(url, path.join(outputDir, 'result'));
    record.finishedAt = new Date().toISOString();
    await save();
  }
  if (record.state !== 'success') throw new Error(`${job.id} ${stage} failed: ${record.failMsg}`);
  return record;
}

const results = await Promise.allSettled(jobs.map(runJob));
manifest.updatedAt = new Date().toISOString();
await save();
const failures = results.filter(result => result.status === 'rejected');
for (const failure of failures) console.error(failure.reason?.stack || failure.reason);
console.log(`DONE stage=${stage} success=${results.length - failures.length}/${results.length}`);
if (failures.length) process.exitCode = 1;
