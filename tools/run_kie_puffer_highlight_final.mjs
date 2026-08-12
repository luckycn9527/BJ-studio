import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const root = 'D:\\workspace\\BJ-studio\\output\\puffer-material-round3-20260805';
const sourceImage = path.join(root, '05-best', 'BEST-H1-GPT-Nano-hybrid.png');
const colorReference = 'C:\\Users\\admin\\AppData\\Local\\Temp\\codex-clipboard-b806762c-b0c8-4df3-8c94-52a2f52e853d.png';
const promptFile = path.join(root, '01-prompts', 'H5-smooth-navy-hood-lining-final.txt');
const outputDir = path.join(root, '09-smooth-navy-hood-lining');
const taskFile = path.join(outputDir, 'task.json');
const outputStem = path.join(outputDir, 'FINAL-H5-smooth-navy-hood-lining');
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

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
      return {
        buffer: Buffer.from(await response.arrayBuffer()),
        contentRange: response.headers.get('content-range') || '',
      };
    } catch (error) {
      lastError = error;
      if (attempt < 4) await sleep(1200 * attempt);
    }
  }
  throw lastError;
}

async function downloadRanged(url) {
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

await fs.mkdir(outputDir, { recursive: true });
let task;
try {
  task = JSON.parse(await fs.readFile(taskFile, 'utf8'));
  console.log(`RESUME H5-smooth-navy-hood-lining-final ${task.taskId}`);
} catch {
  const prompt = (await fs.readFile(promptFile, 'utf8')).trim();
  const dataUrl = `data:image/png;base64,${(await fs.readFile(sourceImage)).toString('base64')}`;
  const colorDataUrl = `data:image/png;base64,${(await fs.readFile(colorReference)).toString('base64')}`;
  console.log('SUBMIT H5-smooth-navy-hood-lining-final');
  const created = await apiJson('POST', `${api}/tasks`, {
    mode: 'white',
    view: 'front',
    productName: '浅冰蓝儿童连帽羽绒服 平整深藏蓝帽内衬',
    sku: 'test-light-blue-puffer-smooth-navy-hood-lining-final',
    model: 'gpt-image-2-image-to-image',
    resolution: '4K',
    aspectRatio: '3:4',
    outputFormat: 'png',
    garmentStructure: 'hooded',
    garmentVolume: 'reference',
    whiteSubjectScale: '74',
    prompt,
    images: [
      { dataUrl, fileName: path.basename(sourceImage), role: 'product', referenceView: 'front' },
      { dataUrl: colorDataUrl, fileName: path.basename(colorReference), role: 'detail', referenceView: 'detail' },
    ],
  });
  task = {
    provider: 'Kie.ai',
    variant: 'H5-smooth-navy-hood-lining-final',
    sourceImage,
    colorReference,
    promptFile,
    outputDir,
    taskId: created.taskId,
    submittedModel: created.model,
    submittedResolution: created.resolution,
    submittedAspectRatio: created.aspectRatio,
    submittedOutputFormat: created.outputFormat,
    state: 'submitted',
  };
  await fs.writeFile(taskFile, JSON.stringify(task, null, 2), 'utf8');
}

const deadline = Date.now() + 30 * 60 * 1000;
while (task.state !== 'success' && Date.now() < deadline) {
  await sleep(12_000);
  const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
  Object.assign(task, {
    state: status.state || 'waiting',
    progress: Number(status.progress || 0),
    requestModel: status.requestModel || '',
    requestResolution: status.requestResolution || '',
    requestAspectRatio: status.requestAspectRatio || '',
    creditsConsumed: status.creditsConsumed ?? null,
    failCode: status.failCode || '',
    failMsg: status.failMsg || '',
    resultImagesFromServer: status.resultImages || [],
  });
  console.log(`POLL H5-smooth-navy-hood-lining-final: ${task.state}`);
  if (task.state === 'success') {
    task.output = await downloadRanged(status.resultUrls[0]);
  }
  await fs.writeFile(taskFile, JSON.stringify(task, null, 2), 'utf8');
  if (['fail', 'failed', 'error'].includes(task.state)) break;
}

console.log(`DONE ${task.state}`);
if (task.state !== 'success') process.exitCode = 1;
