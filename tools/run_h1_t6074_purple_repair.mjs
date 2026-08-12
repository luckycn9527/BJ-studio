import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const root = 'D:\\workspace\\BJ-studio\\output\\X2602420040FT';
const refsDir = path.join(root, '00-references');
const promptFile = path.join(root, '01-prompts', 'PURPLE-color-material-repair-v2.txt');
const taskFile = path.join(root, '02-task-records', 'PURPLE-color-material-repair-v2.json');
const outputStem = path.join(root, '深梅紫_正面静物白底_H1_4K_颜色面料优化_v2');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const chunkSize = 512 * 1024;

const prompt = `对第 1 张当前深梅紫正面静物图执行一次严格、克制的“颜色 + 面料表面”修复。只允许修改服装面料及同色辅料的综合色相、明度、饱和度、光泽和表面微褶；当前图的结构、构图和商品细节全部锁定。

当前结果的明确问题：颜色过暗、过深、偏红紫和酒红紫，阴影接近黑紫；表面高光过强、油亮，布满密集细皱和收缩纹，显得像厚重亮面缎料、油蜡涂层或塑料膜。这些都与实拍不符，必须纠正。

第 2 张完整实拍与第 3、4 张局部实拍共同拥有颜色和面料的最高权重。真实颜色是明亮、清透、偏冷蓝调的中浅紫色：综合色相接近原图的薰衣草紫/冷调紫，不是暗梅红、酒红、葡萄酒紫、紫黑或偏洋红的深紫。整体明度必须明显提高，保留饱和度但不能荧光；高光区域保持准确冷紫，不泛白，阴影区域仍有清楚紫色，绝不能压成黑紫。第 5、6 张复核同一深梅紫在帽子、肩袖、口袋、拉链和徽章周围的真实综合色彩。

真实面料是平整、柔软的高密轻量防风尼龙塔夫：整体低光泽到极低缎面光泽，大面干净平顺；光线表现为宽、柔、低对比的漫射亮部，而不是窄、硬、油亮的反光。只保留绗线附近极少量、短而浅的自然收紧微褶，以及帽口、袖笼、口袋边缘和袖口的克制受力折痕。必须移除当前结果的大面积鱼鳞细皱、密集横纹、皱缩颗粒、油蜡光、湿亮感、塑料膜感、皮革感、金属感和过度锐化。不要把面料磨成无细节的 CGI 平面；应保留真实尼龙的轻薄、细腻、柔和相机质感。

第 1 张当前结果继续作为唯一结构与构图母版。正面视角、主体大小、画面位置、外轮廓、帽型和帽腔、衣长、肩宽、袖型、中央拉链、两只竖向拉链口袋、全部横向绗线数量与位置、每格蓬松体积、袖口、左袖圆形 SNOW KIDS / SINCE 1999 徽章、白底、留白和零阴影均不得改变。拉链布带、拉头、口袋拉链、缝线、袖口必须同步校准为原图同色冷紫；徽章图案、比例、位置和文字保持原样清楚，不得重画或变形。

编辑范围最小化：不改变任何结构像素，不移动或增删绗线、口袋、拉链和 Logo，不改变蓬松度、轮廓、构图、尺寸、背景和光影方向。输出前逐项对照第 2–6 张确认颜色和面料，再逐项对照第 1 张确认结构与构图完全不变。只输出一张完整正面静物白底商品图，无人物、无人台、无衣架、无道具、无文字、无水印。`;

const repairInstruction = '只修复深梅紫颜色和面料：把当前偏暗、偏红、偏酒红的紫色校准成原图明亮清透、偏冷蓝调的中浅紫；把油亮、密集皱缩的表面改成原图平整柔软、低光泽的高密轻量尼龙。结构、绗线、口袋、拉链形状、徽章、蓬松度、构图和纯白背景全部不变。';

const references = [
  [path.join(root, '深梅紫_正面静物白底_H1_4K.png'), 'target', 'front'],
  [path.join(refsDir, 'deep-front-primary.jpg'), 'product', 'front'],
  [path.join(refsDir, 'deep-material-front-baffle.jpg'), 'material', 'detail'],
  [path.join(refsDir, 'deep-material-nylon-seam.jpg'), 'material', 'detail'],
  [path.join(refsDir, 'deep-left-detail.jpg'), 'detail', 'left'],
  [path.join(refsDir, 'deep-side-open.jpg'), 'detail', 'left'],
];

function mimeType(file) {
  const extension = path.extname(file).toLowerCase();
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
        headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8', Range: `bytes=${start}-${end}`, 'User-Agent': 'BJ-Studio/1.0 image-download' },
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
  return { file: outputPath, width: metadata.width, height: metadata.height, format: metadata.format, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') };
}

async function save(task) {
  await fs.writeFile(taskFile, JSON.stringify(task, null, 2), 'utf8');
}

await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');
let task;
try {
  task = JSON.parse(await fs.readFile(taskFile, 'utf8'));
} catch {
  const images = [];
  for (const [file, role, referenceView] of references) {
    images.push({ dataUrl: `data:${mimeType(file)};base64,${(await fs.readFile(file)).toString('base64')}`, fileName: path.basename(file), role, referenceView });
  }
  console.log('SUBMIT PURPLE-color-material-repair-v2');
  const created = await apiJson('POST', `${api}/tasks`, {
    mode: 'white', operation: 'repair', repairInstruction, view: 'front',
    productName: 'X2602420040FT 深梅紫颜色与面料单独修复', sku: 'X2602420040FT-purple-repair-v2',
    model: 'gpt-image-2-image-to-image', resolution: '4K', aspectRatio: '3:4', outputFormat: 'png',
    garmentStructure: 'hooded', garmentVolume: 'reference', whiteSubjectScale: '74', prompt, images,
  });
  task = { id: 'PURPLE-color-material-repair-v2', taskId: created.taskId, state: 'submitted', promptFile, references: references.map(([file, role, referenceView]) => ({ file, role, referenceView })), submittedAt: new Date().toISOString() };
  await save(task);
}

const deadline = Date.now() + 45 * 60 * 1000;
while (Date.now() < deadline) {
  await sleep(12_000);
  const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
  Object.assign(task, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
  console.log(`POLL PURPLE-color-material-repair-v2 ${task.state}`);
  if (task.state === 'success') {
    task.output = await downloadRanged(status.resultUrls[0]);
    task.finishedAt = new Date().toISOString();
    await save(task);
    console.log(`DONE ${task.output.file}`);
    process.exit(0);
  }
  if (['fail', 'failed', 'error'].includes(task.state)) {
    task.finishedAt = new Date().toISOString();
    await save(task);
    throw new Error(`${task.failCode} ${task.failMsg}`.trim());
  }
  await save(task);
}
throw new Error('Purple repair poll timeout');
