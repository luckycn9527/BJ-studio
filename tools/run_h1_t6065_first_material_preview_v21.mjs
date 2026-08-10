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
const requestedVariant = process.env.H1_T6065_VARIANT;
const variant = ['v22-luster', 'v23-volume', 'v24-cn-balanced'].includes(requestedVariant) ? requestedVariant : 'v21';
const isLusterVariant = variant === 'v22-luster';
const isVolumeVariant = variant === 'v23-volume';
const isChineseBalancedVariant = variant === 'v24-cn-balanced';
const usesLusterMaterial = isLusterVariant || isVolumeVariant;
const runDir = path.join(
  skuRoot,
  isChineseBalancedVariant
    ? '21-v24-cn-balanced-material-volume-preview'
    : isVolumeVariant
      ? '20-v23-higher-down-volume-preview'
      : isLusterVariant
        ? '19-v22-lower-matte-higher-luster-preview'
        : '18-v21-first-material-preview',
);
const runTag = isChineseBalancedVariant
  ? 'nano-real-reference-cn-balanced-material-volume-v24-20260810'
  : isVolumeVariant
    ? 'nano-real-reference-higher-down-volume-v23-20260810'
    : isLusterVariant
      ? 'nano-real-reference-lower-matte-higher-luster-v22-20260810'
      : 'nano-real-reference-first-material-preview-v21-20260810';
const promptFile = path.join(promptsDir, `NANO-T6065-${runTag}.txt`);
const taskFile = path.join(tasksDir, `NANO-T6065-${runTag}.json`);
const manifestFile = path.join(runDir, 'manifest.json');
const outputStem = path.join(
  runDir,
  isChineseBalancedVariant
    ? '中灰_Nano真实原图单次_中文提示词平衡材质与蓬松_待确认_v24'
    : isVolumeVariant
      ? '中灰_Nano真实原图单次_保持v22材质加强蓬松_待确认_v23'
      : isLusterVariant
        ? '中灰_Nano真实原图单次_降低磨砂提高柔和光泽_待确认_v22'
        : '中灰_Nano真实原图单次_E1平滑微光材质_待确认_v21',
);
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const chunkSize = 512 * 1024;

const references = [
  { file: path.join(refsDir, 'gray-front-primary.jpg'), role: 'product', referenceView: 'front' },
  { file: path.join(refsDir, 'gray-left-front.jpg'), role: 'product', referenceView: 'left' },
  { file: path.join(refsDir, 'gray-badge-logo-construction.jpg'), role: 'detail', referenceView: 'front' },
  { file: path.join(refsDir, 'user-material-exact-20260807.png'), role: 'material', referenceView: 'detail' },
];

const materialDirection = usesLusterMaterial
  ? `Render the outer shell as smooth, dense, fine lightweight nylon with a gentle but clearly readable satin luster. Across each broad baffle, use a soft wide specular roll-off with slightly brighter clean highlights and transparent midtones, so the shell reads like real lightly coated down-jacket nylon rather than a dry frosted surface. Keep the reflection broad and soft, never hard or plastic. The panels remain visually quiet and continuous at full resolution, with only subtle natural tension beside real seams.`
  : `Render the outer shell like the clean first material target: smooth, dense, fine lightweight nylon with visually quiet continuous panels and a restrained broad low-contrast satin micro-sheen following the baffle curvature. The surface reads clean and uniform at full resolution, without decorative visible weave or artificial surface pattern. Keep only subtle natural tension beside real seams.`;

const volumeDirection = isVolumeVariant
  ? `Keep the real construction, baffle count, seam positions and overall proportions. The hood lies naturally down and backward behind a separate padded stand collar. Increase only the down-fill fullness moderately: each existing broad baffle has a visibly rounder, softly convex face and resilient loft, while seam valleys stay narrow and clearly defined. Preserve the original garment width and length; the filling must look naturally buoyant, never rigid, ballooned or overinflated.`
  : `Keep the real construction and proportions. The hood lies naturally down and backward behind a separate padded stand collar. The broad baffles are softly convex and evenly filled, with narrow natural seam valleys.`;

const prompt = isChineseBalancedVariant
  ? `根据四张真实参考图，生成同一件中灰色儿童长款羽绒服的正面白底电商静物图，不得改成其他款式。

参考图职责：图1决定完整产品身份、直筒宽松版型、衣长、肩袖比例、绗缝布局、中央门襟、斜插袋、袖口和下摆；图2决定真实侧面厚度、充绒蓬松度，以及帽子自然向后落在肩颈位置；图3决定两颗纵向排列的哑黑色领口按扣、五金、上臂圆形徽章、胸前山形标志与准确文字“Since 1999”、袖口小字；图4只决定中灰色外层的颜色和面料光学质感。

严格保持真实版型、分仓数量、缝线位置、衣宽和衣长。帽子自然向后落下，位于独立加厚立领后方。适度增强现有分仓的充绒量：每个宽幅绗缝区域柔软圆润、均匀饱满、具有自然回弹，缝线凹槽保持窄而清晰；不能整体变宽，也不能过度鼓胀。

外层面料为平整、细密、轻薄的羽绒服尼龙，表面干净连续。只保留轻柔、可见但克制的缎面微光：反光范围宽、边缘柔和，随着分仓曲面缓慢变化；亮度介于全哑光和亮面之间。不得出现金属反光、油亮高光或塑料质感，原尺寸下不得出现装饰性织纹和颗粒。

严格正面、自然对称、居中，完整服装约占3:4竖幅画面的74%。背景为纯白色#FFFFFF，不要人物、模特、衣架、道具、裁切、额外文字或水印。`
  : `Create one premium front-view white-background catalog still life of the exact same medium-gray children's long down coat in the four real reference photos.

Image 1 controls the complete product identity, long relaxed silhouette, length, sleeves, quilting layout, covered center placket, diagonal welt pockets, cuffs and hem. Image 2 controls the real side depth, softly full down filling and the hood resting low behind the shoulders. Image 3 controls construction, two vertical matte-black collar snaps, hardware, upper-sleeve badge, chest mountain mark with exact text "Since 1999", and the small cuff text. Image 4 controls only the medium-gray shell color and optical material.

${volumeDirection}

${materialDirection}

Strict centered front view on pure #FFFFFF, complete garment occupying about 74% of a 3:4 portrait canvas. No person, mannequin, hanger, prop, crop, added text or watermark.`;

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

async function downloadRanged(url) {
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

await Promise.all([promptsDir, tasksDir, runDir].map(dir => fs.mkdir(dir, { recursive: true })));
await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');

let record;
try {
  record = JSON.parse(await fs.readFile(taskFile, 'utf8'));
} catch {
  record = {
    id: `NANO-T6065-${runTag}`,
    sku,
    runTag,
    model: 'nano-banana-pro',
    workflow: 'real references only -> one generation -> native-scale visual acceptance -> no follow-up model pass',
    promptFile,
    references,
    state: 'new',
    createdAt: new Date().toISOString(),
  };
}

const saveRecord = async () => {
  record.updatedAt = new Date().toISOString();
  await fs.writeFile(taskFile, JSON.stringify(record, null, 2), 'utf8');
};

if (record.state !== 'success' || !record.output?.file) {
  const images = await imagePayload();
  if (!record.taskId || ['fail', 'failed', 'error'].includes(record.state)) {
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white',
      operation: 'generate',
      repairInstruction: '',
      view: 'front',
      productName: isChineseBalancedVariant
        ? `${sku} 中灰 Nano 中文提示词平衡材质与蓬松单次候选`
        : isVolumeVariant
          ? `${sku} 中灰 Nano 保持v22材质加强蓬松单次候选`
          : isLusterVariant
            ? `${sku} 中灰 Nano 降低磨砂提高柔和光泽单次候选`
            : `${sku} 中灰 Nano E1平滑微光材质单次候选`,
      sku: isChineseBalancedVariant
        ? `${sku}-cn-balanced-material-volume-preview-v24`
        : isVolumeVariant
          ? `${sku}-higher-down-volume-preview-v23`
          : isLusterVariant
            ? `${sku}-lower-matte-higher-luster-preview-v22`
            : `${sku}-first-material-preview-v21`,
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
    await saveRecord();
    console.log(`SUBMIT taskId=${record.taskId}`);
  } else {
    console.log(`RESUME taskId=${record.taskId}`);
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
    console.log(`POLL state=${record.state} progress=${record.progress}`);
    if (record.state === 'success') {
      record.output = await downloadRanged(status.resultUrls?.[0]);
      record.finishedAt = new Date().toISOString();
      record.validation = 'file/header/dimensions only; pending native-scale visual acceptance';
      await saveRecord();
      break;
    }
    await saveRecord();
    if (['fail', 'failed', 'error'].includes(record.state)) throw new Error(`${record.failCode} ${record.failMsg}`.trim());
  }
  if (record.state !== 'success') throw new Error('timed out');
}

const referenceFingerprints = await Promise.all(references.map(reference => fingerprint(reference.file)));
const manifest = {
  sku,
  runTag,
  createdAt: new Date().toISOString(),
  model: 'nano-banana-pro',
  purpose: isChineseBalancedVariant
    ? 'Chinese-prompt candidate balancing moderate down-fill fullness with restrained soft nylon luster after v23 was judged over-glossy; real references only and no prior AI output as input'
    : isVolumeVariant
      ? 'single-variable follow-up candidate: retain the v22 material direction and moderately increase only the existing baffles down-fill fullness; real references only and no prior AI output as input'
      : isLusterVariant
        ? 'single-variable follow-up candidate: reduce the dry frosted impression and raise only the broad soft nylon luster; real references only and no prior AI output as input'
        : 'single candidate using the visually approved E1-like clean smooth low-contrast satin material target without feeding E1 back into the model',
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
    maximumGenerativePasses: 1,
  },
  taskId: record.taskId,
  creditsConsumed: record.creditsConsumed,
  output: record.output,
  status: 'single_candidate_ready_pending_user_confirmation',
};
await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2), 'utf8');
console.log(JSON.stringify({ manifestFile, taskId: record.taskId, output: record.output }, null, 2));
