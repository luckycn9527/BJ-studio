import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602420040FT';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const stagesDir = path.join(root, '03-H1-stages');
const manifestPath = path.join(tasksDir, 'manifest.json');
const prepareScript = 'D:\\workspace\\BJ-studio\\tools\\prepare_h1_t6074_refs.py';
const python = 'D:\\anaconda3\\python.exe';
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const productFacts = `目标商品是 ${sku} 儿童连帽短款羽绒服。结构事实必须来自参考实拍：大体积固定连帽，帽口与高领连为一体；同色中央拉链从下摆到领口；正面左右两条肩部纵向分割线；衣身和袖子均为宽幅横向充绒分区；左右为竖向拉链口袋，口袋位置、长度、拉头和缝线必须对称准确；穿着者左袖保留圆形 SNOW KIDS / SINCE 1999 徽章，位置、比例、方向、边框和图案不得变化；同色弹力袖口；无胸标、无抽绳、无纽扣、无拼色面板。所有颜色、缝线、口袋、拉链、徽章、帽型、分区数量、版型、衣长和服装细节必须与原图完全一致。`;
const cleanOutput = '只输出一件无人、无人台、无衣架、无支架、无人体痕迹的完整正面静物商品。严格正视、居中、左右自然对称，主体约占画面 74%，四周安全留白，纯白 #FFFFFF 零阴影背景，无文字、无水印、无道具、无拼图、无裁切。';

const prompts = {
  B: `H1 阶段 B：把深梅紫原始实拍建立为写实产品摄影 × 轻度 3D 雕塑感的正面白底结构初稿，绝不重新设计商品。第 1 张是正面结构与颜色最高依据；第 2 张复核完整正面比例；第 3 张复核帽口、口袋、拉链、袖标和侧面厚度；第 4 张复核门襟、袖子、面料与徽章；第 5 张复核后背分区和帽子连接；第 6 张只提供 H1 白底静物的构图、体积感、柔光和材质方向，禁止复制其中的衣服款式或颜色。${productFacts} 深梅紫必须综合色相、明度、饱和度与深梅紫实拍一致；同色拉链、口袋拉头、袖口和帽子不得偏色。羽绒格均匀蓬松，压线清楚，面料为真实高密轻量尼龙，低到中等缎面光泽，禁止塑料感、蜡感、云雾斑和随机密集褶皱。${cleanOutput}`,
  D1: `H1 阶段 D1：第 1 张是刚生成的深梅紫正面结构母版，必须像素级锁定其画面位置、正面视角、主体大小、外轮廓、帽型、衣长、肩宽、袖长、中央拉链、两只竖向拉链口袋、横向分区数量与位置、袖口和左袖圆形徽章。第 2–6 张深梅紫实拍只用于复核真实颜色、结构、面料、缝线和侧面厚度。${productFacts} 仅在现有分区内部把羽绒填充提升一个可见等级：绗线位置完全不动，压线形成窄而清楚的凹槽，格子中心宽柔隆起，左右均匀对称；不得增删、合并或移动绗线，不得扩大肩宽、衣长、袖型、口袋或帽子。保持深梅紫原色和同色辅料准确。真实尼龙面料，宽柔高光，沿缝线只有少量自然收紧微褶。${cleanOutput}`,
  N2: `H1 阶段 N2：把第 1 张已确认的深梅紫 D1 结构母版表现为真实高端电商相机棚拍，只探索真实尼龙反光、自然微褶、缝线收紧和相机质感，不承担最终商品结构。第 1 张锁定正面构图、商品比例、帽型、衣长、肩宽、袖型、中央拉链、两只竖向拉链口袋、横向绗线数量、蓬松程度和左袖圆形徽章；第 2、6 张复核真实同款结构；第 3–5 张只提供深梅紫真实面料、绗线、帽口、口袋和摄影质感。${productFacts} 面料为高密轻量防风尼龙，轻薄、柔软、平顺，低到中等缎面光泽；大面干净，微褶少量、不规则且符合缝制受力。删除云雾斑、蜡感、塑料高光、假织纹、颗粒喷涂、过度柔焦和过度锐化。若材质真实感与第 1 张结构冲突，优先保持第 1 张。${cleanOutput}`,
  H1: `H1 最终阶段：执行严格的“结构母版 + 真实材质参考”混合结构回收。输入权责完全隔离：第 1 张 D1 是唯一结构母版，决定最终构图、主体大小、画面位置、外轮廓、帽型、衣长、肩宽、袖型、中央拉链、横向绗线数量和位置、每格蓬松度、两只竖向拉链口袋、袖口和左袖圆形徽章；最终结构必须与第 1 张完全一致。第 2 张 Nano Pro 结果只能提供自然尼龙反光、不规则微褶、真实缝线收紧和相机质感，禁止复制它可能漂移的帽型、口袋、Logo、分区、衣长、袖型、构图或阴影。第 3、4 张是真实深梅紫面料裁片，为材质和颜色最高事实依据；第 5、6 张复核真实正面结构、侧面厚度、帽型、口袋、拉链和徽章。${productFacts} 把第 1 张可能存在的 AI 云雾斑、粉状蜡感和涂抹感替换为真实高密轻量防风尼龙；大面平顺，低到中等缎面光泽，少量受力微褶。保持第 1 张蓬松度和绗线浮雕，绝不压扁或扩大羽绒格，绝不移动或增删绗线。输出前逐项对照第 1 张：帽型、分区、缝线、口袋、拉链、袖标、衣长、袖长、轮廓和构图必须一致；再以第 3–6 张校准深梅紫颜色与真实商品细节。${cleanOutput}`,
};

function colorPrompt(colorName) {
  return `严格换色任务：把第 1 张深梅紫 H1 最终静物图换成第 2–4 张实拍所示的“${colorName}”。第 1 张是唯一结构、构图和质感母版；必须逐像素级保持它的正面视角、画面位置、主体大小、外轮廓、帽型、衣长、肩宽、袖型、横向绗线数量与位置、每个羽绒格体积、中央拉链、两只竖向拉链口袋、袖口、左袖圆形 SNOW KIDS 徽章、缝线、材质、光影、纯白背景和留白完全不变。第 2–4 张只负责提供 ${colorName} 的综合色相、明度、饱和度以及同色拉链、拉头、袖口、缝线、徽章配色；禁止继承其中的人物、姿势、构图、衣服形变、遮挡、背景或不同尺码状态。只允许改变服装外层面料及其同色辅料的颜色；Logo 图案和文字必须保持真实清楚，所有结构细节不得增删、移动、镜像或重画。${colorName} 必须与实拍在中性白光下的真实颜色一致，不能偏灰、偏紫、偏绿或曝光漂白。${cleanOutput}`;
}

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
  return { file: outputPath, width: metadata.width, height: metadata.height, format: metadata.format, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') };
}

async function saveManifest(manifest) {
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  await Promise.all(manifest.tasks.map(task => fs.writeFile(path.join(tasksDir, `${task.id}.json`), JSON.stringify(task, null, 2), 'utf8')));
}

function runPython(args) {
  const result = spawnSync(python, [prepareScript, ...args], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`Reference preparation failed with exit code ${result.status}`);
}

async function reuseImage(file, id) {
  const output = path.join(refsDir, `generated-${id}-reuse.jpg`);
  try {
    await fs.access(output);
  } catch {
    runPython(['--optimize-input', file, '--optimize-output', output, '--max-edge', '3000', '--quality', '94']);
  }
  return output;
}

async function imagePayload(references) {
  const images = [];
  for (const reference of references) {
    images.push({
      dataUrl: `data:${mimeType(reference.file)};base64,${(await fs.readFile(reference.file)).toString('base64')}`,
      fileName: path.basename(reference.file),
      role: reference.role,
      referenceView: reference.referenceView,
    });
  }
  return images;
}

async function runTask(manifest, config) {
  let task = manifest.tasks.find(item => item.id === config.id);
  if (task?.state === 'success' && task.output?.file) {
    try {
      await fs.access(task.output.file);
      console.log(`SKIP ${config.id} success`);
      return task;
    } catch {}
  }
  const promptFile = path.join(promptsDir, `${config.id}.txt`);
  await fs.writeFile(promptFile, `${config.prompt}\n`, 'utf8');
  if (!task) {
    const references = await config.references();
    console.log(`SUBMIT ${config.id}`);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white',
      operation: config.operation || 'generate',
      repairInstruction: config.repairInstruction || '',
      view: 'front',
      productName: config.productName,
      sku: `${sku}-${config.id}`,
      model: config.model,
      resolution: '4K',
      aspectRatio: '3:4',
      outputFormat: 'png',
      garmentStructure: 'hooded',
      garmentVolume: config.volume,
      whiteSubjectScale: '74',
      prompt: config.prompt,
      images: await imagePayload(references),
    });
    task = {
      id: config.id,
      phase: config.phase,
      model: config.model,
      promptFile,
      references,
      taskId: created.taskId,
      submittedModel: created.model,
      submittedResolution: created.resolution,
      submittedAspectRatio: created.aspectRatio,
      submittedOutputFormat: created.outputFormat,
      state: 'submitted',
      submittedAt: new Date().toISOString(),
    };
    manifest.tasks.push(task);
    await saveManifest(manifest);
  } else {
    console.log(`RESUME ${config.id} ${task.taskId}`);
  }

  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
    Object.assign(task, {
      state: status.state || 'waiting',
      progress: Number(status.progress || 0),
      requestModel: status.requestModel || '',
      requestResolution: status.requestResolution || '',
      requestAspectRatio: status.requestAspectRatio || '',
      requestOutputFormat: status.requestOutputFormat || '',
      creditsConsumed: status.creditsConsumed ?? null,
      failCode: status.failCode || '',
      failMsg: status.failMsg || '',
      resultImagesFromServer: status.resultImages || [],
    });
    console.log(`POLL ${config.id} ${task.state}`);
    if (task.state === 'success') {
      task.output = await downloadRanged(status.resultUrls[0], config.outputStem);
      task.finishedAt = new Date().toISOString();
      await saveManifest(manifest);
      return task;
    }
    if (['fail', 'failed', 'error'].includes(task.state)) {
      task.finishedAt = new Date().toISOString();
      await saveManifest(manifest);
      throw new Error(`${config.id} failed: ${task.failCode} ${task.failMsg}`.trim());
    }
    await saveManifest(manifest);
  }
  task.state = 'poll-timeout';
  await saveManifest(manifest);
  throw new Error(`${config.id} poll timeout`);
}

await Promise.all([root, refsDir, promptsDir, tasksDir, stagesDir].map(dir => fs.mkdir(dir, { recursive: true })));
try {
  await fs.access(path.join(refsDir, 'deep-front-primary.jpg'));
} catch {
  runPython([refsDir]);
}

let manifest;
try {
  manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8'));
} catch {
  manifest = { sku, workflow: 'H1 B -> D1 -> N2 -> H1 -> color repair', createdAt: new Date().toISOString(), tasks: [] };
}

const ref = name => path.join(refsDir, name);
const gpt = 'gpt-image-2-image-to-image';
const nano = 'nano-banana-pro';

const B = await runTask(manifest, {
  id: 'B-deep-plum-structure', phase: 'B', model: gpt, volume: 'balanced', prompt: prompts.B,
  productName: `${sku} 深梅紫 H1-B 结构初稿`, outputStem: path.join(stagesDir, 'B-深梅紫-结构初稿'),
  references: async () => [
    [ref('deep-front-primary.jpg'), 'product', 'front'], [ref('deep-front-full.jpg'), 'product', 'front'],
    [ref('deep-left-detail.jpg'), 'product', 'left'], [ref('deep-side-open.jpg'), 'product', 'left'],
    [ref('deep-back.jpg'), 'product', 'back'], [ref('h1-style-reference.jpg'), 'style', 'unknown'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const Breuse = await reuseImage(B.output.file, 'B');

const D1 = await runTask(manifest, {
  id: 'D1-deep-plum-master', phase: 'D1', model: gpt, volume: 'plumper', prompt: prompts.D1,
  productName: `${sku} 深梅紫 H1-D1 结构蓬松母版`, outputStem: path.join(stagesDir, 'D1-深梅紫-结构蓬松母版'),
  references: async () => [
    [Breuse, 'product', 'front'], [ref('deep-front-primary.jpg'), 'product', 'front'],
    [ref('deep-front-full.jpg'), 'product', 'front'], [ref('deep-left-detail.jpg'), 'product', 'left'],
    [ref('deep-side-open.jpg'), 'product', 'left'], [ref('deep-back.jpg'), 'product', 'back'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const D1reuse = await reuseImage(D1.output.file, 'D1');

const N2 = await runTask(manifest, {
  id: 'N2-deep-plum-material', phase: 'N2', model: nano, volume: 'reference', prompt: prompts.N2,
  productName: `${sku} 深梅紫 H1-N2 真实材质方向`, outputStem: path.join(stagesDir, 'N2-深梅紫-真实材质方向'),
  references: async () => [
    [D1reuse, 'product', 'front'], [ref('deep-front-primary.jpg'), 'product', 'front'],
    [ref('deep-material-front-baffle.jpg'), 'material', 'detail'], [ref('deep-material-nylon-seam.jpg'), 'material', 'detail'],
    [ref('deep-left-detail.jpg'), 'detail', 'left'], [ref('deep-back.jpg'), 'product', 'back'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const N2reuse = await reuseImage(N2.output.file, 'N2');

const H1 = await runTask(manifest, {
  id: 'H1-deep-plum-final', phase: 'H1', model: gpt, volume: 'reference', prompt: prompts.H1,
  productName: `${sku} 深梅紫 H1 最终混合结构回收`, outputStem: path.join(root, '深梅紫_正面静物白底_H1_4K'),
  references: async () => [
    [D1reuse, 'product', 'front'], [N2reuse, 'material', 'detail'],
    [ref('deep-material-nylon-seam.jpg'), 'material', 'detail'], [ref('deep-material-front-baffle.jpg'), 'material', 'detail'],
    [ref('deep-front-primary.jpg'), 'product', 'front'], [ref('deep-left-detail.jpg'), 'product', 'left'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const H1reuse = await reuseImage(H1.output.file, 'H1');

for (const color of [
  { id: 'COLOR-sky-blue', name: '天青蓝', front: 'sky-front.jpg', detail: 'sky-color-detail.jpg' },
  { id: 'COLOR-black', name: '黑色', front: 'black-front.jpg', detail: 'black-color-detail.jpg' },
]) {
  const prompt = colorPrompt(color.name);
  await runTask(manifest, {
    id: color.id, phase: 'color', model: gpt, volume: 'reference', operation: 'repair', prompt,
    repairInstruction: `只把深梅紫换成${color.name}，综合色相与同色拉链、拉头、缝线、袖口和徽章配色严格按商品原图；其余结构、材质、绗线、口袋、拉链形状、Logo、构图、光影和背景完全不变。`,
    productName: `${sku} ${color.name} 严格换色`, outputStem: path.join(root, `${color.name}_正面静物白底_4K`),
    references: async () => [
      [H1reuse, 'target', 'front'], [ref(color.front), 'product', 'front'],
      [ref(color.detail), 'material', 'detail'], [ref(color.detail), 'detail', 'left'],
    ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
  });
}

manifest.finishedAt = new Date().toISOString();
await saveManifest(manifest);
console.log(`DONE ${root}`);
