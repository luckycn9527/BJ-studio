import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readImageDimensions } from '../image-metadata.mjs';

const projectDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const defaultTarget = 'C:\\Users\\admin\\AppData\\Local\\Temp\\e0ce30ae77d74f83a0bd90c53ccc5888.png';
const defaultSubject = 'C:\\Users\\admin\\AppData\\Local\\Temp\\4667d6a67017421aad7b1160db04a924.png';
const defaultOutputDir = path.join(projectDir, 'output', 'kie-ad-subject-swap-20260812');
const [targetPath = defaultTarget, subjectPath = defaultSubject, outputDir = defaultOutputDir] = process.argv.slice(2);
const promptPath = path.join(outputDir, 'prompt.txt');
const manifestPath = path.join(outputDir, 'task.json');
const outputStem = path.join(outputDir, 'figure1_model_clothing_swap_nano_banana_pro_2k');
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

const prompt = `Perform a precision edit of Image 1 using Image 2 as the subject reference.

IMAGE AUTHORITY
- Image 1 is the immutable final advertising canvas, layout, pose, camera, crop, background, typography, logos, certification marks, feather prop, lighting, and all non-person pixels.
- Image 2 is the sole authority for the child's identity and the entire outfit.

REQUIRED EDIT
Replace only the girl and everything she is wearing in Image 1 with the exact girl and complete outfit from Image 2. The result must show the same child as Image 2: same face, eye shape and color, natural child age, center-parted brown hair, hair length, skin tone, and small pale flower hair clip. Transfer the complete Image 2 outfit: the very pale blush-pink long hooded puffer coat, oversized padded collar and hood, horizontal quilted down baffles, full long padded sleeves, long hem reaching mid-thigh, cream fuzzy knit garment visible below the coat, and white ribbed tights. Do not retain any part of Image 1's original pink sleeveless vest, white ribbed sweater sleeves, or white pleated skirt.

POSE AND PLACEMENT
Keep Image 1's standing three-quarter/front advertising pose, body position, head position, scale, camera perspective, crop, and overlap with the design. Adapt the long coat naturally to that pose; one hand may rest naturally in the coat pocket and the other arm hangs naturally. The new subject must occupy the same visual region and have realistic child anatomy. Do not copy Image 2's plain studio background or its side/back composition.

PIXEL-LOCKED ADVERTISING DESIGN
Everything outside the replaced person and clothing must remain visually identical to Image 1. Preserve the exact 3:4 canvas and the split cool-light-gray / warm-beige background. Preserve the white feather prop at lower right. Preserve every existing line of Chinese and Latin text exactly, with identical characters, numbers, punctuation, font appearance, size, weight, color, line breaks, spacing, and position. In particular, keep exactly: “1000+ 清洁度”, “634+ 蓬松度”, “90% 绒子含量”, “Easy Flow*”, “GB/T 10288-2016”, “高标蓬松羽绒”, and “洁净好呼吸”. Preserve the red MA mark, blue CNAS mark, lower blue certification emblem, and their exact shapes and positions. Do not redraw, translate, retype, move, cover, remove, or invent any text, logo, mark, number, graphic, border, or background element.

OUTPUT
Return one finished 3:4 e-commerce advertising image only. Photorealistic child and clothing, clean natural skin and fabric, no collage, no before/after, no extra people, no duplicated limbs, no watermark, and no new text. Before output, compare against Image 1 and restore every non-subject pixel or design element that changed.`;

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

function mimeType(filePath) {
  const extension = path.extname(filePath).toLowerCase();
  if (extension === '.png') return 'image/png';
  if (extension === '.webp') return 'image/webp';
  return 'image/jpeg';
}

async function kieRequest(url, apiKey, options = {}) {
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
      try {
        payload = text ? JSON.parse(text) : {};
      } catch {
        payload = { message: text || `HTTP ${response.status}` };
      }
      if (!response.ok || payload?.success === false || (payload?.code && Number(payload.code) >= 400)) {
        const error = new Error(payload?.msg || payload?.message || `Kie.ai HTTP ${response.status}`);
        error.retryable = response.status === 429 || response.status >= 500;
        throw error;
      }
      return payload;
    } catch (error) {
      lastError = error;
      if (attempt >= 5 || error?.retryable === false) break;
      await sleep(1_500 * attempt);
    }
  }
  throw lastError;
}

async function upload(filePath, apiKey, label) {
  const bytes = await fs.readFile(filePath);
  const dataUrl = `data:${mimeType(filePath)};base64,${bytes.toString('base64')}`;
  const digest = createHash('sha256').update(bytes).digest('hex');
  const extension = path.extname(filePath).toLowerCase() || '.png';
  const payload = await kieRequest('https://kieai.redpandaai.co/api/file-base64-upload', apiKey, {
    method: 'POST',
    body: JSON.stringify({
      base64Data: dataUrl,
      uploadPath: 'bj-studio/sources',
      fileName: `${label}-${digest.slice(0, 12)}${extension}`,
    }),
  });
  const url = payload?.data?.downloadUrl || payload?.data?.fileUrl;
  if (!url) throw new Error(`Kie.ai upload did not return a URL for ${label}`);
  return { filePath, sha256: digest, bytes: bytes.length, url };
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

async function downloadResult(url) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8', 'User-Agent': 'BJ-Studio/1.0 image-download' },
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`Result download failed with HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error('Kie.ai returned an unsupported image file');
  const extension = metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`;
  const outputPath = `${outputStem}${extension}`;
  await fs.writeFile(outputPath, buffer);
  return {
    file: outputPath,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
}

await loadLocalEnv();
const apiKey = String(process.env.KIE_API_KEY || '').trim();
if (!apiKey) throw new Error('KIE_API_KEY is not configured in the project environment');
await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(promptPath, `${prompt}\n`, 'utf8');

let manifest = {};
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch {}

if (manifest.state !== 'success' || !manifest.output?.file) {
  if (!manifest.taskId || ['fail', 'failed', 'error'].includes(manifest.state)) {
    const [target, subject] = await Promise.all([
      upload(targetPath, apiKey, 'ad-layout-target'),
      upload(subjectPath, apiKey, 'model-outfit-reference'),
    ]);
    const created = await kieRequest('https://api.kie.ai/api/v1/jobs/createTask', apiKey, {
      method: 'POST',
      body: JSON.stringify({
        model: 'nano-banana-pro',
        input: {
          prompt,
          image_input: [target.url, subject.url],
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
      promptFile: promptPath,
      references: [target, subject].map(({ url: _url, ...item }) => item),
      submittedAt: new Date().toISOString(),
    };
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    console.log(`SUBMIT ${taskId}`);
  }

  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(10_000);
    const payload = await kieRequest(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(manifest.taskId)}`, apiKey);
    const status = parseTask(payload, manifest.taskId);
    Object.assign(manifest, status, { updatedAt: new Date().toISOString() });
    console.log(`POLL ${status.state} ${status.progress}`);
    if (status.state === 'success') {
      if (!status.resultUrls[0]) throw new Error('Kie.ai task succeeded without an image URL');
      manifest.output = await downloadResult(status.resultUrls[0]);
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
