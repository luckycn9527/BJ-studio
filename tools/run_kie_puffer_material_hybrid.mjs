import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const root = 'D:\\workspace\\BJ-studio\\output\\puffer-material-round3-20260805';
const manifestPath = path.join(root, 'generation-manifest.json');
const variant = 'H1-gpt-hybrid-recovery';
const model = 'gpt-image-2-image-to-image';
const promptFile = path.join(root, '01-prompts', 'H1-gpt-hybrid-recovery.txt');
const outputDir = path.join(root, '03-hybrid', variant);
const refsRoot = path.join(root, '00-material-references');
const references = [
  ['D:\\workspace\\BJ-studio\\output\\puffer-white-bg-gpt-round2-20260805\\04-best\\BEST-D1-balanced-inflation.png', 'product', 'front'],
  [path.join(root, '02-first-wave', 'N2-nano-real-camera', 'result-1.jpg'), 'material', 'detail'],
  [path.join(refsRoot, '01-clean-nylon-and-seam.jpg'), 'material', 'detail'],
  [path.join(refsRoot, '02-front-baffle-surface.jpg'), 'material', 'detail'],
  ['C:\\Users\\admin\\Downloads\\新建文件夹 (2)\\2026 6 23 雪中飞39348.jpg', 'product', 'front'],
  ['C:\\Users\\admin\\Downloads\\新建文件夹 (2)\\2026 6 23 雪中飞39426.jpg', 'product', 'left'],
];
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function mimeType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  return extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg';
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
      const response = await fetch(url, {
        redirect: 'follow',
        headers: {
          Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8',
          Range: `bytes=${start}-${end}`,
          'User-Agent': 'BJ-Studio/1.0 image-download',
        },
        signal: AbortSignal.timeout(90_000),
      });
      if (!response.ok && response.status !== 206) throw new Error(`HTTP ${response.status}`);
      return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
    } catch (error) {
      lastError = error;
      if (attempt < 4) await sleep(1200 * attempt);
    }
  }
  throw lastError;
}

async function downloadRanged(url, outputStem) {
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const range = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = range ? Number(range[2]) : first.buffer.length;
  const chunks = [first.buffer];
  let offset = first.buffer.length;
  while (offset < total) {
    const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1));
    chunks.push(next.buffer);
    offset += next.buffer.length;
  }
  const file = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(file);
  if (!metadata?.width || !metadata?.height) throw new Error('Downloaded output is not a supported image');
  const extension = metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`;
  const outputPath = `${outputStem}${extension}`;
  await fs.writeFile(outputPath, file);
  return {
    file: outputPath,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: file.length,
    sha256: createHash('sha256').update(file).digest('hex'),
  };
}

async function save(manifest) {
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  await Promise.all(manifest.tasks.map(task => fs.writeFile(path.join(task.outputDir, 'task.json'), JSON.stringify(task, null, 2), 'utf8')));
}

await fs.mkdir(outputDir, { recursive: true });
const manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
let task = manifest.tasks.find(item => item.variant === variant);
if (!task) {
  const images = [];
  for (const [file, role, referenceView] of references) {
    images.push({
      dataUrl: `data:${mimeType(file)};base64,${(await fs.readFile(file)).toString('base64')}`,
      fileName: path.basename(file), role, referenceView,
    });
  }
  const prompt = (await fs.readFile(promptFile, 'utf8')).trim();
  console.log(`SUBMIT ${variant}`);
  const created = await apiJson('POST', `${api}/tasks`, {
    mode: 'white', view: 'front',
    productName: '浅冰蓝儿童连帽羽绒服 GPT Nano 混合材质回收',
    sku: 'test-light-blue-puffer-material-hybrid',
    model, resolution: '4K', aspectRatio: '3:4', outputFormat: 'png',
    garmentStructure: 'hooded', garmentVolume: 'reference', whiteSubjectScale: '74',
    prompt, images,
  });
  task = {
    phase: 'hybrid', variant, model, promptFile, outputDir,
    references: references.map(([file, role, referenceView]) => ({ file, role, referenceView })),
    taskId: created.taskId,
    submittedModel: created.model,
    submittedResolution: created.resolution,
    submittedAspectRatio: created.aspectRatio,
    submittedOutputFormat: created.outputFormat,
    state: 'submitted',
  };
  manifest.tasks.push(task);
  await save(manifest);
}

const deadline = Date.now() + 30 * 60 * 1000;
while ((task.state !== 'success' || !task.outputs?.length) && Date.now() < deadline) {
  await sleep(12_000);
  const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
  Object.assign(task, {
    state: status.state || 'waiting', progress: Number(status.progress || 0),
    requestModel: status.requestModel || '', requestResolution: status.requestResolution || '',
    requestAspectRatio: status.requestAspectRatio || '', requestOutputFormat: status.requestOutputFormat || '',
    creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '',
    resultImagesFromServer: status.resultImages || [],
  });
  console.log(`POLL ${variant}: ${task.state}`);
  if (task.state === 'success') {
    task.outputs = [];
    for (let index = 0; index < (status.resultUrls || []).length; index += 1) {
      task.outputs.push(await downloadRanged(status.resultUrls[index], path.join(outputDir, `result-${index + 1}`)));
    }
  } else if (['fail', 'failed', 'error'].includes(task.state)) break;
  await save(manifest);
}

manifest.hybridFinishedAt = new Date().toISOString();
await save(manifest);
console.log(`DONE ${task.state}`);
if (task.state !== 'success') process.exitCode = 1;
