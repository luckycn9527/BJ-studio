import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const skuRoot = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(skuRoot, '00-references');
const promptsDir = path.join(skuRoot, '01-prompts');
const tasksDir = path.join(skuRoot, '02-task-records');
const runDir = path.join(skuRoot, '16-v19-stable-baseline');
const runTag = 'nano-real-reference-single-pass-stability-v19-20260810';
const promptFile = path.join(promptsDir, `NANO-T6065-${runTag}.txt`);
const manifestFile = path.join(runDir, 'manifest.json');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const chunkSize = 512 * 1024;

const references = [
  { file: path.join(refsDir, 'gray-front-primary.jpg'), role: 'product', referenceView: 'front' },
  { file: path.join(refsDir, 'gray-left-front.jpg'), role: 'product', referenceView: 'left' },
  { file: path.join(refsDir, 'gray-badge-logo-construction.jpg'), role: 'detail', referenceView: 'front' },
  { file: path.join(refsDir, 'user-material-exact-20260807.png'), role: 'material', referenceView: 'detail' },
];

const prompt = `Create one premium front-view white-background catalog still life of the exact same medium-gray children's long down coat shown in the real reference photos. Use only the four real inputs; do not invent a new design.

Reference roles:
- Image 1 controls the complete product identity: straight relaxed child-size silhouette, length, shoulder and sleeve shape, quilting layout, covered center placket, diagonal welt pockets, cuffs, hem and placement of all marks.
- Image 2 controls the real side depth, down-fill fullness and the hood resting low behind the collar and shoulders.
- Image 3 controls the two black collar snaps, hardware, chest mountain mark with exact text "Since 1999", the black-and-white upper-sleeve badge and the small cuff text.
- Image 4 controls only the medium-gray shell color and optical material.

Render the real construction with broad, softly convex down-filled baffles and narrow natural seam valleys. The rear hood is present but relaxed backward behind the neck; the separate padded front collar remains visible with exactly two vertical matte-black snaps.

The outer shell is smooth, dense, fine lightweight nylon. Large panels are clean, even and continuous, with a restrained soft satin micro-sheen that follows the broad baffle curvature. Keep only sparse, shallow tension folds immediately beside real seams. The surface has no visible weave, decorative texture, glitter, speckling, mottling or hard glossy stripes.

Strict front view, centered, natural symmetry, one complete garment occupying about 74% of a 3:4 portrait canvas. Pure #FFFFFF background with no floor shadow. Show the full hood/collar, both sleeves and hem. No person, mannequin, hanger, stand, prop, crop, collage, added text or watermark.`;

const candidates = ['R1', 'R2', 'R3'];

function mimeType(file) {
  const ext = path.extname(file).toLowerCase();
  return ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
}

async function fileFingerprint(file) {
  const buffer = await fs.readFile(file);
  return {
    file,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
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
  const outputStem = path.join(runDir, `中灰_Nano单次真实原图_稳定性测试_v19-${candidate}`);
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
      workflow: 'real references only -> one generation -> no generative edit -> no surface post-processing',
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
        operation: 'generate',
        repairInstruction: '',
        view: 'front',
        productName: `${sku} 中灰 Nano 真实原图单次稳定基线 ${candidate}`,
        sku: `${sku}-stable-baseline-v19-${candidate}`,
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
        record.validation = 'file/header/dimensions only; requires independent original-resolution visual acceptance';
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
  Promise.all(references.map(reference => fileFingerprint(reference.file))),
  imagePayload(),
]);
const results = await Promise.all(candidates.map(candidate => runCandidate(candidate, images)));
const manifest = {
  sku,
  runTag,
  createdAt: new Date().toISOString(),
  model: 'nano-banana-pro',
  purpose: 'repeatability audit for a no-cumulative-edit production baseline',
  promptFile,
  promptSha256: createHash('sha256').update(prompt).digest('hex'),
  referenceFingerprints,
  invariantRequest: {
    operation: 'generate',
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
