import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const skuRoot = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const promptsDir = path.join(skuRoot, '01-prompts');
const tasksDir = path.join(skuRoot, '02-task-records');
const runDir = path.join(skuRoot, '17-v20-stable-single-material-edit');
const runTag = 'nano-fixed-master-single-material-edit-v20-20260810';
const promptFile = path.join(promptsDir, `NANO-T6065-${runTag}.txt`);
const manifestFile = path.join(runDir, 'manifest.json');
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const target = path.join(skuRoot, '05-nano-direct-test', '中灰_NanoBananaPro_正确版型落帽蓬松_待确认_v2.jpg');
const material = path.join(skuRoot, '00-references', 'user-material-exact-20260807.png');
const references = [
  { file: target, role: 'target', referenceView: 'front' },
  { file: target, role: 'product', referenceView: 'front' },
  { file: material, role: 'material', referenceView: 'detail' },
];

const prompt = `Edit Image 1 conservatively. Images 1 and 2 are identical copies of the only product, geometry, composition and identity master. Image 3 controls only the medium-gray outer-shell color and optical material; ignore its person, hands, opening, inner layers and local composition.

Change only the optical surface of the medium-gray outer shell to match Image 3: smooth, dense, fine lightweight nylon with clean continuous panels and a restrained, broad, low-contrast satin micro-sheen following the existing baffle curvature. Keep only the shallow tension folds already present beside real seams.

Keep Image 1 unchanged for silhouette, hood-down position, collar and two black snaps, hood tabs and hardware, shoulders, sleeves, length, every quilting seam, every baffle's existing volume, center placket, hidden zipper, pockets, cuffs, hem, black inner parts, badge, mountain mark, exact text, subject scale, front view and pure-white background. Do not add visible weave, decorative texture, speckling, mottling, hard highlight stripes or new wrinkles. Do not redraw or move any construction or mark.`;

const repairInstruction = '只替换中灰外层的光学材质，使其成为真实参考中的细密轻薄尼龙与克制宽面微光；结构母版的版型、落帽、领口双扣、帽片五金、全部绗线、鼓包体积、门襟、口袋、袖口、下摆、三处标识和文字逐像素保持。只做一次材质编辑，不重绘结构，不新增纹理、斑点、云斑、高光条或褶皱。';
const candidates = ['E1', 'E2', 'E3'];

function mimeType(file) {
  const ext = path.extname(file).toLowerCase();
  return ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
}

async function fingerprint(file) {
  const buffer = await fs.readFile(file);
  return { file, bytes: buffer.length, sha256: createHash('sha256').update(buffer).digest('hex') };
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

async function imagePayload() {
  return Promise.all(references.map(async reference => ({
    dataUrl: `data:${mimeType(reference.file)};base64,${(await fs.readFile(reference.file)).toString('base64')}`,
    fileName: path.basename(reference.file),
    role: reference.role,
    referenceView: reference.referenceView,
  })));
}

async function fetchChunk(url, start, end) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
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
      if (attempt < 5) await sleep(1500 * attempt);
    }
  }
  throw lastError;
}

async function downloadRanged(url, outputStem) {
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const match = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = match ? Number(match[2]) : first.buffer.length;
  const chunks = [first.buffer];
  let offset = first.buffer.length;
  while (offset < total) {
    const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1));
    if (!next.buffer.length) throw new Error(`empty download chunk at ${offset}`);
    chunks.push(next.buffer);
    offset += next.buffer.length;
  }
  const buffer = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error('downloaded output is not a supported image');
  const extension = metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`;
  const file = `${outputStem}${extension}`;
  await fs.writeFile(file, buffer);
  return {
    file,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
}

async function runCandidate(candidate, images) {
  const taskFile = path.join(tasksDir, `NANO-T6065-${runTag}-${candidate}.json`);
  const outputStem = path.join(runDir, `中灰_Nano固定母版单次材质编辑_稳定性测试_v20-${candidate}`);
  let record;
  try {
    record = JSON.parse(await fs.readFile(taskFile, 'utf8'));
  } catch {
    record = {
      id: `NANO-T6065-${runTag}-${candidate}`,
      sku,
      runTag,
      candidate,
      model: 'nano-banana-pro',
      workflow: 'fixed approved geometry master -> one material edit -> no follow-up generation -> no post-processing',
      promptFile,
      references,
      state: 'new',
      createdAt: new Date().toISOString(),
    };
  }
  const save = async () => {
    record.updatedAt = new Date().toISOString();
    await fs.writeFile(taskFile, JSON.stringify(record, null, 2), 'utf8');
  };
  if (record.state !== 'success' || !record.output?.file) {
    if (!record.taskId || ['fail', 'failed', 'error'].includes(record.state)) {
      const created = await apiJson('POST', `${api}/tasks`, {
        mode: 'white',
        operation: 'repair',
        repairInstruction,
        view: 'front',
        productName: `${sku} 中灰 Nano 固定母版单次材质编辑 ${candidate}`,
        sku: `${sku}-stable-material-edit-v20-${candidate}`,
        model: 'nano-banana-pro',
        resolution: '4K',
        aspectRatio: '3:4',
        outputFormat: 'png',
        garmentStructure: 'reference',
        garmentVolume: 'reference',
        whiteSubjectScale: '74',
        prompt,
        images,
      });
      Object.assign(record, { taskId: created.taskId, state: 'submitted', submittedAt: new Date().toISOString() });
      await save();
      console.log(`SUBMIT ${candidate} taskId=${record.taskId}`);
    } else {
      console.log(`RESUME ${candidate} taskId=${record.taskId}`);
    }
    const deadline = Date.now() + 45 * 60 * 1000;
    while (Date.now() < deadline) {
      await sleep(12_000);
      const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
      Object.assign(record, {
        state: status.state || 'waiting',
        progress: Number(status.progress || 0),
        creditsConsumed: status.creditsConsumed ?? null,
        failCode: status.failCode || '',
        failMsg: status.failMsg || '',
        requestModel: status.requestModel || '',
        requestResolution: status.requestResolution || '',
        requestAspectRatio: status.requestAspectRatio || '',
        resultImagesFromServer: status.resultImages || [],
      });
      console.log(`POLL ${candidate} state=${record.state} progress=${record.progress}`);
      if (record.state === 'success') {
        record.output = await downloadRanged(status.resultUrls?.[0], outputStem);
        record.finishedAt = new Date().toISOString();
        record.validation = 'file/header/dimensions only; requires independent original-resolution visual stability audit';
        await save();
        return record;
      }
      await save();
      if (['fail', 'failed', 'error'].includes(record.state)) throw new Error(`${candidate}: ${record.failCode} ${record.failMsg}`.trim());
    }
    throw new Error(`${candidate}: timed out`);
  }
  return record;
}

await Promise.all([promptsDir, tasksDir, runDir].map(dir => fs.mkdir(dir, { recursive: true })));
await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');
const [referenceFingerprints, images] = await Promise.all([
  Promise.all(references.map(reference => fingerprint(reference.file))),
  imagePayload(),
]);
const results = await Promise.all(candidates.map(candidate => runCandidate(candidate, images)));
const manifest = {
  sku,
  runTag,
  createdAt: new Date().toISOString(),
  model: 'nano-banana-pro',
  purpose: 'repeatability audit for a fixed-master single-material-edit baseline',
  promptFile,
  promptSha256: createHash('sha256').update(prompt).digest('hex'),
  repairInstructionSha256: createHash('sha256').update(repairInstruction).digest('hex'),
  referenceFingerprints,
  invariantRequest: {
    operation: 'repair',
    resolution: '4K',
    aspectRatio: '3:4',
    garmentStructure: 'reference',
    garmentVolume: 'reference',
    whiteSubjectScale: '74',
  },
  candidates: results.map(record => ({
    candidate: record.candidate,
    taskId: record.taskId,
    output: record.output,
    creditsConsumed: record.creditsConsumed,
  })),
  status: 'outputs_ready_pending_visual_stability_audit',
};
await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2), 'utf8');
console.log(JSON.stringify({ manifestFile, candidates: manifest.candidates }, null, 2));
