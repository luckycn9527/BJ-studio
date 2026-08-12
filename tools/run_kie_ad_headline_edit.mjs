import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readImageDimensions } from '../image-metadata.mjs';

const projectDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourcePath = process.argv[2] || path.join(projectDir, 'output', 'kie-ad-subject-swap-20260812', 'figure1_model_clothing_swap_nano_banana_pro_2k.png');
const outputDir = process.argv[3] || path.join(projectDir, 'output', 'kie-ad-subject-swap-20260812');
const manifestPath = path.join(outputDir, 'headline-edit-task.json');
const promptPath = path.join(outputDir, 'headline-edit-prompt.txt');
const outputStem = path.join(outputDir, 'figure1_model_clothing_swap_headline_nano_banana_pro_2k');
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

const prompt = `Use case: text-localization / precision text replacement.
Asset type: finished 3:4 Chinese e-commerce advertising image.

Make exactly one localized edit to Image 1.

CHANGE ONLY THE BOTTOM LARGE BLACK TWO-LINE HEADLINE:
- Delete the existing first line “高标蓬松羽绒” and replace it verbatim with “绗线锁暖绒”.
- Delete the existing second line “洁净好呼吸” and replace it verbatim with “防钻绒更安心”.
- Final two lines must read exactly:
绗线锁暖绒
防钻绒更安心

Exact character check:
First line: 绗(U+7ED7) 线(U+7EBF) 锁(U+9501) 暖(U+6696) 绒(U+7ED2).
Second line: 防(U+9632) 钻(U+94BB) 绒(U+7ED2) 更(U+66F4) 安(U+5B89) 心(U+5FC3).

Keep the headline in the same lower-left region, with the same bold black condensed Chinese sans-serif appearance, visual weight, approximate font size, left alignment, line spacing, and relationship to the bottom margin. Fit both complete lines cleanly without clipping or covering the model.

PIXEL-LOCK EVERYTHING ELSE. Keep the same child, face, hair clip, pose, hands, full outfit, coat construction and color; keep all other copy and numbers; keep Easy Flow*, the GB/T line, MA/CNAS/certification marks, feather prop, split background, lighting, crop, 3:4 canvas, and every layout position unchanged. Do not alter, redraw, retype, move, blur, sharpen, recolor, crop, or add anything outside the two old headline lines. No extra text and no watermark. Before output, compare with Image 1 and restore every non-headline element that changed.`;

async function loadLocalEnv() {
  try {
    const contents = await fs.readFile(path.join(projectDir, '.env'), 'utf8');
    for (const line of contents.split(/\r?\n/)) {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
      if (!match || process.env[match[1]] !== undefined) continue;
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}

async function request(url, apiKey, options = {}) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...(options.headers || {}),
        },
        signal: AbortSignal.timeout(300_000),
      });
      const text = await response.text();
      let payload;
      try { payload = text ? JSON.parse(text) : {}; } catch { payload = { message: text || `HTTP ${response.status}` }; }
      if (!response.ok || payload?.success === false || (payload?.code && Number(payload.code) >= 400)) {
        const error = new Error(payload?.msg || payload?.message || `Kie.ai HTTP ${response.status}`);
        error.retryable = response.status === 429 || response.status >= 500;
        throw error;
      }
      return payload;
    } catch (error) {
      lastError = error;
      if (attempt >= 5 || error?.retryable === false) break;
      await sleep(attempt * 1_500);
    }
  }
  throw lastError;
}

async function upload(filePath, apiKey) {
  const bytes = await fs.readFile(filePath);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const extension = path.extname(filePath).toLowerCase() || '.png';
  const mime = extension === '.webp' ? 'image/webp' : extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg' : 'image/png';
  const payload = await request('https://kieai.redpandaai.co/api/file-base64-upload', apiKey, {
    method: 'POST',
    body: JSON.stringify({
      base64Data: `data:${mime};base64,${bytes.toString('base64')}`,
      uploadPath: 'bj-studio/sources',
      fileName: `ad-headline-target-${sha256.slice(0, 12)}${extension}`,
    }),
  });
  const url = payload?.data?.downloadUrl || payload?.data?.fileUrl;
  if (!url) throw new Error('Kie.ai upload did not return a URL');
  return { url, sha256, bytes: bytes.length };
}

function parseTask(payload, taskId) {
  const data = payload?.data || {};
  let result = {};
  let params = {};
  try { result = typeof data.resultJson === 'string' ? JSON.parse(data.resultJson || '{}') : (data.resultJson || {}); } catch {}
  try { params = typeof data.param === 'string' ? JSON.parse(data.param || '{}') : (data.param || data.paramJson || {}); } catch {}
  let input = params?.input || {};
  try { input = typeof input === 'string' ? JSON.parse(input || '{}') : input; } catch { input = {}; }
  return {
    taskId: data.taskId || taskId,
    state: data.state || 'waiting',
    progress: Number(data.progress || 0),
    resultUrls: Array.isArray(result?.resultUrls) ? result.resultUrls : [],
    failCode: data.failCode || '',
    failMsg: data.failMsg || '',
    creditsConsumed: data.creditsConsumed ?? null,
    requestModel: params?.model || data.model || '',
    requestResolution: input?.resolution || '',
    requestAspectRatio: input?.aspect_ratio || '',
  };
}

async function download(url) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8', 'User-Agent': 'BJ-Studio/1.0 image-download' },
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`Result download failed with HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error('Kie.ai returned an unsupported image');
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

await loadLocalEnv();
const apiKey = String(process.env.KIE_API_KEY || '').trim();
if (!apiKey) throw new Error('KIE_API_KEY is not configured');
await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(promptPath, `${prompt}\n`, 'utf8');

let manifest = {};
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch {}

if (manifest.state !== 'success' || !manifest.output?.file) {
  if (!manifest.taskId || ['fail', 'failed', 'error'].includes(manifest.state)) {
    const source = await upload(sourcePath, apiKey);
    const created = await request('https://api.kie.ai/api/v1/jobs/createTask', apiKey, {
      method: 'POST',
      body: JSON.stringify({
        model: 'nano-banana-pro',
        input: {
          prompt,
          image_input: [source.url],
          output_format: 'png',
          aspect_ratio: '3:4',
          resolution: '2K',
        },
      }),
    });
    const taskId = created?.data?.taskId;
    if (!taskId) throw new Error('Kie.ai did not return taskId');
    manifest = {
      taskId,
      state: 'submitted',
      provider: 'Kie.ai',
      model: 'nano-banana-pro',
      resolution: '2K',
      aspectRatio: '3:4',
      source: { file: sourcePath, sha256: source.sha256, bytes: source.bytes },
      promptFile: promptPath,
      submittedAt: new Date().toISOString(),
    };
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    console.log(`SUBMIT ${taskId}`);
  }

  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(10_000);
    const status = parseTask(await request(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(manifest.taskId)}`, apiKey), manifest.taskId);
    Object.assign(manifest, status, { updatedAt: new Date().toISOString() });
    console.log(`POLL ${status.state} ${status.progress}`);
    if (status.state === 'success') {
      if (!status.resultUrls[0]) throw new Error('Kie.ai task succeeded without an image URL');
      manifest.output = await download(status.resultUrls[0]);
      manifest.finishedAt = new Date().toISOString();
      await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
      break;
    }
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    if (['fail', 'failed', 'error'].includes(status.state)) throw new Error(`${status.failCode} ${status.failMsg}`.trim());
  }
}

if (manifest.state !== 'success' || !manifest.output?.file) throw new Error(`Kie.ai task incomplete: ${manifest.state || 'unknown'}`);
console.log(JSON.stringify(manifest.output));
