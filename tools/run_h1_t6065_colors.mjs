import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const stagesDir = path.join(root, '03-H1-stages');
const manifestPath = path.join(tasksDir, 'manifest.json');
const prepareScript = 'D:\\workspace\\BJ-studio\\tools\\prepare_h1_t6065_refs.py';
const python = 'C:\\Users\\admin\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const productFacts = `目标商品是 ${sku} 儿童中长款羽绒服。结构事实必须严格来自参考实拍：直身略宽松的中长款轮廓，衣长至大腿中下部；大体积可拆卸充绒帽，帽子与高领结构连为宽厚环抱式帽领，静物正面状态将帽体自然向后放下并展开在肩颈两侧，帽身、黑色内里、连接边、帽口、帽片和按扣位置必须按实拍；帽子正面闭合时只有两枚纵向排列的圆形哑黑按扣，禁止把整排银色按扣暴露在关闭门襟上。中央黑色拉链被从领口到下摆的宽同色挡风门襟完整覆盖，关闭状态不露整条拉链牙；左右是无拉链的斜向长条嵌线口袋，位置、角度、长度和缝线完全一致，禁止改成拉链袋或贴袋。衣身与袖子为宽幅横向充绒分区，分区数量、位置及与口袋、门襟的交接关系严格按实拍；直筒袖口，黑色内袖口仅可在袖口内侧轻微可见；直下摆。固定标识必须准确保留且只保留实拍存在的三处：画面右侧胸口为黑色山峰图形加准确英文“Since 1999”；同侧上臂为黑白圆形山峰布章；画面左侧外袖口靠边有小号黑色“Since 1999”。禁止增加、删除、镜像、移位、重写或伪造任何标识，禁止旧静物图中不存在于原图的袖口乱码、品牌字样或装饰。颜色、绗线、帽领、按扣、门襟、隐藏拉链、口袋、标识、面料、版型和全部细节必须与原图完全一致。`;
const colorFacts = '中灰是低饱和中等偏浅的冷中性灰，带非常轻微的灰褐/灰紫底调，但不能偏米黄、偏粉、偏蓝或变成深炭灰；中性白光下必须与中灰实拍综合色一致，明暗面都保留真实灰色，不得被白底曝光漂白。';
const cleanOutput = '只输出一件无人、无人台、无衣架、无支架、无人体痕迹的完整正面静物商品。镜头严格正视，商品居中、左右自然对称，主体约占画面 74%，完整显示帽领、双袖和下摆，四周安全留白，纯白 #FFFFFF 零阴影背景，无额外文字、无水印、无道具、无拼图、无裁切。';

const prompts = {
  B: `H1 阶段 B：把中灰色原始实拍建立为写实产品摄影 × 轻度 3D 雕塑感的正面白底结构初稿，绝不重新设计商品。第 1 张是正面关闭状态、衣长、绗线、门襟、口袋、胸标、袖章和中灰颜色的最高依据；第 2 张复核侧前轮廓、帽领厚度、口袋和袖章；第 3 张复核打开状态下的黑色拉链、宽挡风门襟、按扣、黑色帽内里与帽领连接，但最终仍保持关闭；第 4 张复核后背分区、帽子背面和中长款比例；第 5 张复核胸口山峰“Since 1999”的准确形状、字序和真实面料；第 6 张旧矿蓝静物图只辅助无人正面构图及帽子向后放下的摆法，禁止继承其颜色、额外袖口文字、错误按扣、错误标识或任何与实拍冲突的细节。${productFacts} ${colorFacts} 面料为平整柔软的高密轻量防风尼龙，低光泽到轻微缎面光泽，大面干净，缝线附近只有少量自然收紧微褶；禁止塑料感、油蜡感、云雾斑、粗织纹和过亮高光。${cleanOutput}`,
  D1: `H1 阶段 D1：第 1 张是刚生成的中灰正面结构母版，锁定其正面构图、主体大小、外轮廓、中长衣长、肩宽、袖长、帽体与高领、左右帽片、门襟、隐藏拉链、斜向无拉链口袋、横向分区、袖口和下摆。第 2–6 张中灰实拍复核真实结构、颜色、标识、面料、帽领连接和侧面厚度。${productFacts} 仅在现有分区内部把羽绒填充提升一个克制可见等级：绗线位置完全不动，压线形成窄而自然的凹槽，格子中心宽柔隆起；不得增删、合并或移动绗线，不得改变衣长、肩宽、袖型、门襟、口袋、帽领、胸标、袖章或袖口小字。${colorFacts} 真实轻量尼龙，宽柔低对比高光，沿缝线仅少量受力微褶。${cleanOutput}`,
  N2: `H1 阶段 N2：把第 1 张中灰 D1 结构母版表现为真实高端电商相机棚拍，只探索真实尼龙反光、自然微褶、缝线收紧和相机质感，不承担最终结构。第 1 张锁定构图、比例、帽领、衣长、门襟、隐藏拉链、口袋、绗线、标识和蓬松度；第 2、6 张复核同款结构；第 3–5 张只提供中灰真实面料、颜色、缝线、标识和摄影质感。${productFacts} ${colorFacts} 面料平整柔软、低光泽，微褶少量、不规则且符合缝制受力。删除云雾斑、蜡感、塑料高光、假织纹、颗粒喷涂、过度柔焦和过度锐化。若材质真实感与第 1 张结构冲突，优先保持第 1 张。${cleanOutput}`,
  H1: `H1 最终阶段：执行严格的“结构母版 + 真实材质参考”混合结构回收。第 1 张 D1 是唯一结构母版，决定最终构图、主体大小、外轮廓、中长衣长、帽领与帽片、肩宽、袖型、宽门襟、隐藏拉链、横向绗线、口袋、胸口山峰“Since 1999”、圆形袖章、袖口小字和下摆；最终结构必须与第 1 张一致。第 2 张 Nano Pro 结果只能提供自然尼龙反光、不规则微褶、真实缝线收紧和相机质感，禁止复制其可能漂移的结构、标识或构图。第 3、4 张是真实中灰面料裁片，为材质和颜色最高依据；第 5、6 张复核真实正面结构、帽领、门襟、口袋和固定标识。${productFacts} ${colorFacts} 把第 1 张可能存在的 AI 云雾斑、粉状蜡感和涂抹感替换为真实高密轻量防风尼龙；大面平顺、柔软、低光泽，少量受力微褶。保持第 1 张蓬松度和绗线浮雕，绝不压扁、扩大羽绒格或移动绗线。输出前逐项核对结构、三处标识、颜色与材质。${cleanOutput}`,
};

function colorPrompt(colorName) {
  return `严格换色任务：把第 1 张中灰 H1 最终静物图换成第 2–4 张实拍所示的“${colorName}”。第 1 张是唯一结构、构图和材质母版；必须保持它的正面视角、画面位置、主体大小、外轮廓、中长衣长、帽体与高领、帽片、门襟、隐藏拉链、横向绗线、羽绒格体积、斜向无拉链口袋、袖口、下摆、光影和纯白背景完全不变。第 2–4 张只负责提供 ${colorName} 的综合色相、明度、饱和度及同色门襟、缝线、帽片颜色，禁止继承人物、姿势、背景、形变或遮挡。只改外层面料及同色辅料颜色；画面右胸黑色山峰“Since 1999”、同侧上臂黑白圆章、画面左袖口小号黑色“Since 1999”、黑色内里、黑色拉链及实拍五金颜色全部保持不变，文字必须准确，不得变色、重写、增删、镜像或移位。${colorName} 必须与实拍在中性白光下的真实颜色一致，不能被白底曝光漂白。${cleanOutput}`;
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
  try { await fs.access(output); } catch { runPython(['--optimize-input', file, '--optimize-output', output, '--max-edge', '3000', '--quality', '94']); }
  return output;
}

async function imagePayload(references) {
  const images = [];
  for (const reference of references) {
    images.push({ dataUrl: `data:${mimeType(reference.file)};base64,${(await fs.readFile(reference.file)).toString('base64')}`, fileName: path.basename(reference.file), role: reference.role, referenceView: reference.referenceView });
  }
  return images;
}

async function runTask(manifest, config) {
  let task = manifest.tasks.find(item => item.id === config.id);
  if (task?.state === 'success' && task.output?.file) {
    try { await fs.access(task.output.file); console.log(`SKIP ${config.id} success`); return task; } catch {}
  }
  if (task && ['fail', 'failed', 'error'].includes(task.state)) {
    manifest.tasks = manifest.tasks.filter(item => item !== task);
    task = undefined;
  }
  const promptFile = path.join(promptsDir, `${config.id}.txt`);
  await fs.writeFile(promptFile, `${config.prompt}\n`, 'utf8');
  if (!task) {
    const references = await config.references();
    console.log(`SUBMIT ${config.id}`);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white', operation: config.operation || 'generate', repairInstruction: config.repairInstruction || '', view: 'front',
      productName: config.productName, sku: `${sku}-${config.id}`, model: config.model, resolution: '4K', aspectRatio: '3:4', outputFormat: 'png',
      garmentStructure: 'reference', garmentVolume: config.volume, whiteSubjectScale: '74', prompt: config.prompt, images: await imagePayload(references),
    });
    task = { id: config.id, phase: config.phase, model: config.model, promptFile, references, taskId: created.taskId, state: 'submitted', submittedAt: new Date().toISOString() };
    manifest.tasks.push(task);
    await saveManifest(manifest);
  } else console.log(`RESUME ${config.id} ${task.taskId}`);

  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
    Object.assign(task, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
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
  throw new Error(`${config.id} poll timeout`);
}

await Promise.all([root, refsDir, promptsDir, tasksDir, stagesDir].map(dir => fs.mkdir(dir, { recursive: true })));
try { await fs.access(path.join(refsDir, 'gray-front-primary.jpg')); } catch { runPython([refsDir]); }
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch { manifest = { sku, workflow: 'H1 B -> D1 -> N2 -> H1 -> color repair', createdAt: new Date().toISOString(), tasks: [] }; }
const ref = name => path.join(refsDir, name);
const gpt = 'gpt-image-2-image-to-image';
const nano = 'nano-banana-pro';

const B = await runTask(manifest, {
  id: 'B-mid-gray-structure', phase: 'B', model: gpt, volume: 'balanced', prompt: prompts.B,
  productName: `${sku} 中灰 H1-B 结构初稿`, outputStem: path.join(stagesDir, 'B-中灰-结构初稿'),
  references: async () => [
    [ref('gray-front-primary.jpg'), 'product', 'front'], [ref('gray-left-front.jpg'), 'product', 'left'],
    [ref('gray-open-construction.jpg'), 'detail', 'front'], [ref('gray-back.jpg'), 'product', 'back'],
    [ref('gray-logo-material-detail.jpg'), 'detail', 'front'], [ref('old-static-style.jpg'), 'style', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const Breuse = await reuseImage(B.output.file, 'B');

const D1 = await runTask(manifest, {
  id: 'D1-mid-gray-master', phase: 'D1', model: gpt, volume: 'plumper', prompt: prompts.D1,
  productName: `${sku} 中灰 H1-D1 结构蓬松母版`, outputStem: path.join(stagesDir, 'D1-中灰-结构蓬松母版'),
  references: async () => [
    [Breuse, 'product', 'front'], [ref('gray-front-primary.jpg'), 'product', 'front'], [ref('gray-left-front.jpg'), 'product', 'left'],
    [ref('gray-open-construction.jpg'), 'detail', 'front'], [ref('gray-back.jpg'), 'product', 'back'], [ref('gray-badge-logo-construction.jpg'), 'detail', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const D1reuse = await reuseImage(D1.output.file, 'D1');

const N2 = await runTask(manifest, {
  id: 'N2-mid-gray-material', phase: 'N2', model: nano, volume: 'reference', prompt: prompts.N2,
  productName: `${sku} 中灰 H1-N2 真实材质方向`, outputStem: path.join(stagesDir, 'N2-中灰-真实材质方向'),
  references: async () => [
    [D1reuse, 'product', 'front'], [ref('gray-front-primary.jpg'), 'product', 'front'],
    [ref('gray-material-front-baffle.jpg'), 'material', 'detail'], [ref('gray-material-nylon-seam.jpg'), 'material', 'detail'],
    [ref('gray-logo-material-detail.jpg'), 'detail', 'front'], [ref('gray-open-construction.jpg'), 'detail', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const N2reuse = await reuseImage(N2.output.file, 'N2');

const H1 = await runTask(manifest, {
  id: 'H1-mid-gray-final', phase: 'H1', model: gpt, volume: 'reference', prompt: prompts.H1,
  productName: `${sku} 中灰 H1 最终混合结构回收`, outputStem: path.join(root, '中灰_正面静物白底_H1_4K'),
  references: async () => [
    [D1reuse, 'product', 'front'], [N2reuse, 'material', 'detail'], [ref('gray-material-nylon-seam.jpg'), 'material', 'detail'],
    [ref('gray-material-front-baffle.jpg'), 'material', 'detail'], [ref('gray-front-primary.jpg'), 'product', 'front'], [ref('gray-badge-logo-construction.jpg'), 'detail', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});

if (process.env.H1_BASE_ONLY === '1') {
  manifest.baseFinishedAt = new Date().toISOString();
  await saveManifest(manifest);
  console.log(`BASE_DONE ${H1.output.file}`);
  process.exit(0);
}

const H1reuse = await reuseImage(H1.output.file, 'H1');
for (const color of [
  { id: 'COLOR-dusty-pink', name: '灰粉色', front: 'pink-front.jpg', detail: 'pink-color-detail.jpg' },
  { id: 'COLOR-mineral-blue', name: '矿蓝色', front: 'blue-front.jpg', detail: 'blue-color-detail.jpg' },
  { id: 'COLOR-black', name: '黑色', front: 'black-front.jpg', detail: 'black-color-detail.jpg' },
]) {
  const prompt = colorPrompt(color.name);
  await runTask(manifest, {
    id: color.id, phase: 'color', model: gpt, volume: 'reference', operation: 'repair', prompt,
    repairInstruction: `只把中灰换成${color.name}，综合色相及同色门襟、缝线和帽体严格按商品原图；三处黑色标识、黑白圆章、黑色内里、黑色拉链、按扣和五金保持原样；结构、绗线、口袋、门襟、材质、构图、光影和背景完全不变。`,
    productName: `${sku} ${color.name} 严格换色`, outputStem: path.join(root, `${color.name}_正面静物白底_4K`),
    references: async () => [
      [H1reuse, 'target', 'front'], [ref(color.front), 'product', 'front'], [ref(color.detail), 'material', 'detail'], [ref(color.detail), 'detail', 'left'],
    ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
  });
}
manifest.finishedAt = new Date().toISOString();
await saveManifest(manifest);
console.log(`DONE ${root}`);
