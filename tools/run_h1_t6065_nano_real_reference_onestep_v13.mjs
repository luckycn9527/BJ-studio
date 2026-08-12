import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const runTag = 'nano-real-reference-onestep-v13-20260809';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const runDir = path.join(root, '09-nano-v13-real-reference-onestep-test');
const promptFile = path.join(promptsDir, `NANO-T6065-${runTag}.txt`);
const taskFile = path.join(tasksDir, `NANO-T6065-${runTag}.json`);
const outputStem = path.join(runDir, '中灰_NanoBananaPro_真实同款一步直出_待确认_v13');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const chunkSize = 512 * 1024;

const references = [
  { file: path.join(root, '黑色_正面静物白底_4K.png'), role: 'product', referenceView: 'front' },
  { file: path.join(refsDir, 'black-front.jpg'), role: 'hood', referenceView: 'front' },
  { file: path.join(refsDir, 'user-material-exact-20260807.png'), role: 'material', referenceView: 'detail' },
  { file: path.join(refsDir, 'gray-badge-logo-construction.jpg'), role: 'logo', referenceView: 'detail' },
  { file: path.join(refsDir, 'gray-left-front.jpg'), role: 'detail', referenceView: 'left' },
];

const prompt = `Create one clean 4K front-view white-background catalog still life of the exact same child long puffer coat, in the real medium-gray color.

Reference authority is strict and separated:
- Image 1 is the complete same-SKU static geometry and construction master. Copy its exact long straight silhouette, width, length, shoulders, sleeves, baffle count and seam positions, covered center zipper placket, two diagonal welt pockets, two-snap padded collar, hood tabs and hardware, black inner cuffs, hem, badge placement, chest logo and cuff text. Use none of Image 1's black color, surface dirt or mottling.
- Image 2 is the real same-SKU black wearing photo and controls only true down-fill fullness and the hood-down spatial relationship. The large rear hood rests backward around the neck and across the back of the shoulders; it is low and relaxed behind the separate two-snap collar, not a tall upright oval cavity. Ignore the person, black color, pose, pants, shoes, lighting and background.
- Image 3 is the user's exact real medium-gray shell reference and has absolute authority for color and optical material only.
- Image 4 locks the real badge/logo shapes, positions and exact text. Chest and left cuff must read exactly "Since 1999"; never 1988 or 1989.
- Image 5 confirms the same-SKU side depth, loose straight fit and construction only.

Down filling: retain every existing seam but make each chamber realistically full. Chest, abdomen, lower body, shoulder caps and sleeves have broad smooth convex centers; every existing seam forms a narrow soft trough. Do not enlarge width or length and do not use wrinkles or dirty shading to simulate loft. Large panel faces stay calm; only a few short shallow tension folds immediately beside seams.

Exact shell: smooth ultra-fine high-density lightweight down-jacket nylon matching Image 3, with essentially invisible yarns/weave. It is clean semi-dull technical nylon, not dry dead-matte cloth. Each curved baffle has a broad continuous same-color reflection following its curvature, about 8% lighter than local midtone, with very soft feathered edges. The reflection is readable but restrained: no white stripe, oily wet shine, plastic, satin or metallic glare.

Exact color: neutral medium gray from Image 3, low saturation and even across the entire garment. No mauve, purple, pink, blue, beige, charcoal or washed-out white shift.

Hard reject: powder/chalk, gray fog, snowflake dots, white/black speckles, stains, cloudy mottling, random tonal islands, visible canvas weave, fibers, peach skin, brushed cloth, suede, cotton, paper, dense random wrinkles, handprints, noisy sharpening or smeared texture.

Composition: one complete garment only, strict front view, centered, subject about 74% of a 3:4 canvas, full collar/hood, both sleeves and hem visible, pure #FFFFFF shadowless background. No person, mannequin, hanger, stand, props, crop, collage or watermark.`;

function mime(file) {
  const ext = path.extname(file).toLowerCase();
  return ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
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
      const result = await response.json();
      if (!response.ok || !result?.ok) throw new Error(result?.message || `HTTP ${response.status}`);
      return result.data;
    } catch (error) {
      lastError = error;
      if (attempt < 5) await sleep(1800 * attempt);
    }
  }
  throw lastError;
}

async function encode() {
  return Promise.all(references.map(async ref => ({
    dataUrl: `data:${mime(ref.file)};base64,${(await fs.readFile(ref.file)).toString('base64')}`,
    fileName: path.basename(ref.file), role: ref.role, referenceView: ref.referenceView,
  })));
}

async function fetchChunk(url, start, end) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8', Range: `bytes=${start}-${end}`, 'User-Agent': 'BJ-Studio/1.0 image-download' },
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok && response.status !== 206) throw new Error(`DOWNLOAD HTTP ${response.status}`);
  return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
}

async function download(url) {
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
  const buffer = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error('unsupported image output');
  const file = `${outputStem}${metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`}`;
  await fs.writeFile(file, buffer);
  return { file, width: metadata.width, height: metadata.height, format: metadata.format, bytes: buffer.length, sha256: createHash('sha256').update(buffer).digest('hex') };
}

await Promise.all([promptsDir, tasksDir, runDir].map(dir => fs.mkdir(dir, { recursive: true })));
await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');
let record;
try { record = JSON.parse(await fs.readFile(taskFile, 'utf8')); }
catch { record = { id: `NANO-T6065-${runTag}`, sku, runTag, phase: 'real-reference-one-step', model: 'nano-banana-pro', promptFile, references, state: 'new', createdAt: new Date().toISOString() }; }

if (record.state !== 'success' || !record.output?.file) {
  if (!record.taskId || ['fail', 'failed', 'error'].includes(record.state)) {
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white', operation: 'generate', view: 'front', productName: `${sku} 中灰 真实同款一步直出`, sku: `${sku}-${runTag}`,
      model: 'nano-banana-pro', resolution: '4K', aspectRatio: '3:4', outputFormat: 'png',
      garmentStructure: 'reference', garmentVolume: 'plumper', whiteSubjectScale: '74', prompt, images: await encode(),
    });
    Object.assign(record, { taskId: created.taskId, state: 'submitted', submittedAt: new Date().toISOString() });
    await fs.writeFile(taskFile, JSON.stringify(record, null, 2), 'utf8');
    console.log(`SUBMIT ${record.taskId}`);
  }
  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    Object.assign(record, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', requestModel: status.requestModel || '', requestResolution: status.requestResolution || '', requestAspectRatio: status.requestAspectRatio || '', resultImagesFromServer: status.resultImages || [], updatedAt: new Date().toISOString() });
    console.log(`POLL ${record.state}`);
    if (record.state === 'success') {
      record.output = await download(status.resultUrls?.[0]);
      record.finishedAt = new Date().toISOString();
      record.validation = 'non-destructive candidate; file/header/dimensions recorded; requires original-resolution visual review';
      await fs.writeFile(taskFile, JSON.stringify(record, null, 2), 'utf8');
      break;
    }
    await fs.writeFile(taskFile, JSON.stringify(record, null, 2), 'utf8');
    if (['fail', 'failed', 'error'].includes(record.state)) throw new Error(`${record.failCode} ${record.failMsg}`.trim());
  }
}

if (record.state !== 'success' || !record.output?.file) throw new Error(`task incomplete: ${record.state}`);
console.log(JSON.stringify(record.output, null, 2));
