import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419238FWXT';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const stagesDir = path.join(root, '03-H1-stages');
const manifestPath = path.join(tasksDir, 'manifest.json');
const prepareScript = 'D:\\workspace\\BJ-studio\\tools\\prepare_h1_t6016_refs.py';
const python = 'C:\\Users\\admin\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const productFacts = `目标商品是 ${sku} 儿童短款连帽羽绒服，结构事实严格来自同品号实拍。版型为直身略宽松、长度到臀部上方，肩线自然，衣身正面下摆近水平。固定式充绒连帽与高领相连；无人静物正面时帽子必须完整自然地向后放下，帽顶位于高领后方，仅在肩颈后露出低矮连续的圆弧帽体，严禁肩膀两侧出现分离三角翻片、耳朵状垂片、披肩片、拆卸片、多层假帽或竖起戴起的正面帽口。中央是从高领到下摆完整可见的同衣身颜色拉链，窄拉链带、链齿和拉头均按实拍同色，禁止改成黑色、银色或增加挡风门襟。左右下前身各一条近竖向略微倾斜的同色拉链口袋，位置、长度、角度、窄嵌条和拉头完全按原图，禁止改成贴袋、无拉链袋或大斜插袋。衣身和袖子为宽幅横向充绒分区，正面分区数量、压线位置及与主拉链、口袋和袖窿的交接不变；袖口为直筒外袖口，内部露出短而一致的黑色针织防风袖口。固定标识只有画面右侧胸部一枚黑色山峰图形及准确清晰的 “Since 1999”，位置、大小、字体比例按实拍；禁止增加袖章、下摆织唛、另一侧胸标、额外文字或装饰，禁止镜像、移位或改写。颜色、帽领、绗线、口袋、拉链、胸标、内袖口、面料、版型和全部服装细节必须与原图完全一致。`;
const colorFacts = '浅海蓝是非常浅、低饱和、干净柔和的冷调海蓝色，带轻微青绿底调，接近冰川薄荷蓝但仍明确是浅蓝；中性白光下必须与浅海蓝实拍综合色一致，不得漂成纯白或灰白，不得偏绿成薄荷绿，不得偏紫、偏灰或变成高饱和青蓝。';
const materialFacts = '面料为平整柔软的高密轻量防风尼龙，表面细腻均匀、低光泽到极轻微缎面光泽，大面呈宽柔连续高光，缝线和袖窿附近只有少量真实受力微褶；必须保留干净轻薄尼龙感，禁止云雾斑、深浅水波斑、粉状蜡感、油膜感、塑料壳感、水彩涂抹、粗织纹、颗粒喷涂、皱纸感、过密碎褶、强镜面高光或过度柔焦。';
const cleanOutput = '只输出一件无人、无人台、无衣架、无支架、无人体痕迹的完整正面静物商品。镜头严格正视，商品居中、左右自然对称，主体约占画面 74%，完整显示帽领、双袖、黑色内袖口和下摆，四周安全留白；纯白 #FFFFFF 零阴影背景，无额外文字、无水印、无道具、无拼图、无裁切。';

const prompts = {
  B: `H1 阶段 B：将浅海蓝原始实拍建立为写实产品摄影 × 轻度 3D 雕塑感的正面白底结构初稿，绝不重新设计商品。第 1 张正面关闭图是衣长、外轮廓、横向分区、同色主拉链、同色口袋拉链、胸标、内袖口和浅海蓝的最高依据；第 2 张复核侧前轮廓、帽领厚度和口袋；第 3 张复核敞开状态下主拉链、内里和前片构造，但成品必须关闭；第 4 张复核帽片、帽口、高领连接、胸标字样与真实材质；第 5 张复核后背分区和完整帽体；第 6 张只示范静物中帽子向后放下的低矮连续圆弧摆法，禁止复制它的衣长、颜色、口袋、绗线或标识。${productFacts} 最终画面绝不能看到竖起、戴起或向正面张开的帽口。${colorFacts} ${materialFacts} ${cleanOutput}`,
  D1: `H1 阶段 D1：第 1 张是刚生成的浅海蓝正面结构母版，锁定其构图、主体大小、短款外轮廓、肩宽、袖长、帽子向后放下的完整连帽与高领、同色主拉链、同色近竖向口袋拉链、横向分区、画面右侧胸标、黑色内袖口和下摆。第 2–6 张同品号实拍复核真实结构、颜色、材质、帽领连接、前后分区和侧面厚度。${productFacts} 仅在现有分区内部把羽绒填充提升一个克制可见等级：压线形成窄而自然的凹槽，格子中心宽柔隆起；不得增删、合并或移动绗线，不得改变衣长、肩宽、袖型、拉链、口袋、帽领、胸标或内袖口。${colorFacts} ${materialFacts} ${cleanOutput}`,
  N2: `H1 阶段 N2：把第 1 张浅海蓝 D1 结构母版表现为真实高端电商相机棚拍，只探索真实轻量尼龙反光、少量自然微褶、缝线收紧和相机质感，不承担最终结构。第 1 张锁定构图、比例、帽领、衣长、同色主拉链、同色口袋拉链、绗线、胸标、黑色内袖口和蓬松度；第 2、3 张复核同款结构；第 4、5 张是浅海蓝真实面料和缝线最高依据；第 6 张复核胸标、拉链和帽领。${productFacts} ${colorFacts} ${materialFacts} 若材质探索与第 1 张结构冲突，优先保持第 1 张。${cleanOutput}`,
  H1: `H1 最终阶段：执行严格的“结构母版 + 真实材质参考”混合结构回收。第 1 张 D1 是唯一结构母版，决定最终构图、主体大小、短款外轮廓、帽子向后放下的完整连帽与高领、肩宽、袖型、同色主拉链、横向绗线、同色近竖向拉链口袋、胸标、黑色内袖口和下摆，最终结构必须与第 1 张一致。第 2 张 Nano Pro 结果只能提供真实尼龙宽柔反光、少量不规则微褶、缝线收紧和相机质感，禁止复制其可能漂移的结构、标识或构图。第 3、4 张是真实浅海蓝面料裁片，为材质和颜色最高依据；第 5、6 张复核同品号正面结构、拉链、口袋、帽领和胸标。${productFacts} ${colorFacts} ${materialFacts} 把第 1 张可能存在的 AI 云雾斑、粉蜡涂抹感和深浅斑块替换成干净均匀的真实轻量尼龙，大面平顺，保持其蓬松度和绗线浮雕，绝不压扁、扩大羽绒格或移动绗线。输出前逐项核对完整帽体、分区、同色拉链、口袋、胸标文字、黑色内袖口、颜色和材质。${cleanOutput}`,
};

function colorPrompt(label, outputName, description) {
  return `严格换色任务：把第 1 张浅海蓝 H1 最终静物图换成第 2–4 张同品号实拍所示的“${label}”（商品颜色名：${outputName}）。第 1 张是唯一结构、构图和材质母版；必须保持它的正面视角、画面位置、主体大小、外轮廓、短款衣长、完整连帽与高领、横向绗线、羽绒格体积、近竖向拉链口袋、黑色针织内袖口、胸标位置与图文、下摆、光影和纯白背景完全不变。第 2–4 张只负责提供综合色相、明度、饱和度和该色真实尼龙质感，禁止继承人物、姿势、背景、形变或遮挡。换色必须覆盖外层面料、同色缝线、帽体、中央拉链带/链齿/拉头、两侧口袋拉链带/链齿/拉头，使全部随衣身变为实拍同色；黑色针织内袖口与胸标图文保持原样。胸标不得重写、增删、镜像或移位。颜色标准：${description} ${materialFacts} ${cleanOutput}`;
}

function mimeType(file) { const ext = path.extname(file).toLowerCase(); return ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg'; }

async function apiJson(method, url, body) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, { method, headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined, signal: AbortSignal.timeout(300_000) });
      const payload = await response.json();
      if (!response.ok || !payload?.ok) throw new Error(payload?.message || `HTTP ${response.status}`);
      return payload.data;
    } catch (error) { lastError = error; if (attempt < 5) await sleep(1800 * attempt); }
  }
  throw lastError;
}

async function fetchChunk(url, start, end) {
  let lastError;
  for (let attempt = 1; attempt <= 4; attempt += 1) {
    try {
      const response = await fetch(url, { redirect: 'follow', headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8', Range: `bytes=${start}-${end}`, 'User-Agent': 'BJ-Studio/1.0 image-download' }, signal: AbortSignal.timeout(90_000) });
      if (!response.ok && response.status !== 206) throw new Error(`HTTP ${response.status}`);
      return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
    } catch (error) { lastError = error; if (attempt < 4) await sleep(1200 * attempt); }
  }
  throw lastError;
}

async function downloadRanged(url, outputStem) {
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const range = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = range ? Number(range[2]) : first.buffer.length;
  const chunks = [first.buffer];
  let offset = first.buffer.length;
  while (offset < total) { const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1)); chunks.push(next.buffer); offset += next.buffer.length; }
  const file = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(file);
  if (!metadata?.width || !metadata?.height) throw new Error('Downloaded output is not a supported image');
  const outputPath = `${outputStem}${metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`}`;
  await fs.writeFile(outputPath, file);
  return { file: outputPath, width: metadata.width, height: metadata.height, format: metadata.format, bytes: file.length, sha256: createHash('sha256').update(file).digest('hex') };
}

async function saveManifest(manifest) {
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  await Promise.all(manifest.tasks.map(task => fs.writeFile(path.join(tasksDir, `${task.id}.json`), JSON.stringify(task, null, 2), 'utf8')));
}
function runPython(args) { const result = spawnSync(python, [prepareScript, ...args], { stdio: 'inherit' }); if (result.status !== 0) throw new Error(`Reference preparation failed with exit code ${result.status}`); }
async function reuseImage(file, id) { const output = path.join(refsDir, `generated-${id}-reuse.jpg`); try { await fs.access(output); } catch { runPython(['--optimize-input', file, '--optimize-output', output, '--max-edge', '3000', '--quality', '94']); } return output; }
async function imagePayload(references) { const images = []; for (const reference of references) images.push({ dataUrl: `data:${mimeType(reference.file)};base64,${(await fs.readFile(reference.file)).toString('base64')}`, fileName: path.basename(reference.file), role: reference.role, referenceView: reference.referenceView }); return images; }

async function runTask(manifest, config) {
  let task = manifest.tasks.find(item => item.id === config.id);
  if (task?.state === 'success' && task.output?.file) { try { await fs.access(task.output.file); console.log(`SKIP ${config.id} success`); return task; } catch {} }
  if (task && ['fail', 'failed', 'error'].includes(task.state)) { manifest.tasks = manifest.tasks.filter(item => item !== task); task = undefined; }
  const promptFile = path.join(promptsDir, `${config.id}.txt`);
  await fs.writeFile(promptFile, `${config.prompt}\n`, 'utf8');
  if (!task) {
    const references = await config.references();
    console.log(`SUBMIT ${config.id}`);
    const created = await apiJson('POST', `${api}/tasks`, { mode: 'white', operation: config.operation || 'generate', repairInstruction: config.repairInstruction || '', view: 'front', productName: config.productName, sku: `${sku}-${config.id}`, model: config.model, resolution: '4K', aspectRatio: '3:4', outputFormat: 'png', garmentStructure: 'reference', garmentVolume: config.volume, whiteSubjectScale: '74', prompt: config.prompt, images: await imagePayload(references) });
    task = { id: config.id, phase: config.phase, model: config.model, promptFile, references, taskId: created.taskId, state: 'submitted', submittedAt: new Date().toISOString() };
    manifest.tasks.push(task); await saveManifest(manifest);
  } else console.log(`RESUME ${config.id} ${task.taskId}`);
  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
    Object.assign(task, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
    console.log(`POLL ${config.id} ${task.state}`);
    if (task.state === 'success') { task.output = await downloadRanged(status.resultUrls[0], config.outputStem); task.finishedAt = new Date().toISOString(); await saveManifest(manifest); return task; }
    if (['fail', 'failed', 'error'].includes(task.state)) { task.finishedAt = new Date().toISOString(); await saveManifest(manifest); throw new Error(`${config.id} failed: ${task.failCode} ${task.failMsg}`.trim()); }
    await saveManifest(manifest);
  }
  throw new Error(`${config.id} poll timeout`);
}

await Promise.all([root, refsDir, promptsDir, tasksDir, stagesDir].map(dir => fs.mkdir(dir, { recursive: true })));
try { await fs.access(path.join(refsDir, 'blue-front-primary.jpg')); } catch { runPython([refsDir]); }
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch { manifest = { sku, workflow: 'H1 B -> D1 -> N2 -> H1 -> color repair', createdAt: new Date().toISOString(), tasks: [] }; }
const ref = name => path.join(refsDir, name);
const gpt = 'gpt-image-2-image-to-image';
const nano = 'nano-banana-pro';

const B = await runTask(manifest, { id: 'B-light-sea-blue-structure-v1', phase: 'B', model: gpt, volume: 'balanced', prompt: prompts.B, productName: `${sku} 浅海蓝 H1-B 结构初稿`, outputStem: path.join(stagesDir, 'B-浅海蓝-结构初稿'), references: async () => [
  [ref('blue-front-primary.jpg'), 'product', 'front'], [ref('blue-left-front.jpg'), 'product', 'left'], [ref('blue-open-front.jpg'), 'detail', 'front'], [ref('blue-hood-logo-detail.jpg'), 'detail', 'front'], [ref('blue-back.jpg'), 'product', 'back'], [ref('hood-down-layout-style.jpg'), 'style', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const Breuse = await reuseImage(B.output.file, 'B');

const D1 = await runTask(manifest, { id: 'D1-light-sea-blue-master-v1', phase: 'D1', model: gpt, volume: 'plumper', prompt: prompts.D1, productName: `${sku} 浅海蓝 H1-D1 结构蓬松母版`, outputStem: path.join(stagesDir, 'D1-浅海蓝-结构蓬松母版'), references: async () => [
  [Breuse, 'product', 'front'], [ref('blue-front-primary.jpg'), 'product', 'front'], [ref('blue-left-front.jpg'), 'product', 'left'], [ref('blue-back.jpg'), 'product', 'back'], [ref('blue-hood-logo-detail.jpg'), 'detail', 'front'], [ref('hood-down-layout-style.jpg'), 'style', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const D1reuse = await reuseImage(D1.output.file, 'D1');

const N2 = await runTask(manifest, { id: 'N2-light-sea-blue-material-v1', phase: 'N2', model: nano, volume: 'reference', prompt: prompts.N2, productName: `${sku} 浅海蓝 H1-N2 真实材质方向`, outputStem: path.join(stagesDir, 'N2-浅海蓝-真实材质方向'), references: async () => [
  [D1reuse, 'product', 'front'], [ref('blue-front-primary.jpg'), 'product', 'front'], [ref('blue-left-front.jpg'), 'product', 'left'], [ref('blue-material-front-baffle.jpg'), 'material', 'detail'], [ref('blue-material-logo-seam.jpg'), 'material', 'detail'], [ref('blue-zip-pocket-detail.jpg'), 'detail', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const N2reuse = await reuseImage(N2.output.file, 'N2');

const H1 = await runTask(manifest, { id: 'H1-light-sea-blue-final-v1', phase: 'H1', model: gpt, volume: 'reference', prompt: prompts.H1, productName: `${sku} 浅海蓝 H1 最终混合结构回收`, outputStem: path.join(root, '浅海蓝_正面静物白底_H1_4K'), references: async () => [
  [D1reuse, 'product', 'front'], [N2reuse, 'material', 'detail'], [ref('blue-material-front-baffle.jpg'), 'material', 'detail'], [ref('blue-material-logo-seam.jpg'), 'material', 'detail'], [ref('blue-front-primary.jpg'), 'product', 'front'], [ref('blue-zip-pocket-detail.jpg'), 'detail', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });

if (process.env.H1_BASE_ONLY === '1') { manifest.baseFinishedAt = new Date().toISOString(); await saveManifest(manifest); console.log(`BASE_DONE ${H1.output.file}`); process.exit(0); }

const H1reuse = await reuseImage(H1.output.file, 'H1');
for (const color of [
  { id: 'COLOR-cherry-blossom-pink', label: '实拍樱花粉', outputName: '樱花粉', front: 'pink-front.jpg', detail: 'pink-color-material.jpg', extra: 'pink-front-color.jpg', description: '很浅、低饱和、柔和干净的冷调樱花粉，带极轻微淡紫粉底调；不得偏白、偏灰、偏橙、偏肉色、偏桃色或变成高饱和糖果粉。' },
  { id: 'COLOR-black', label: '实拍黑色', outputName: '黑色', front: 'black-front.jpg', detail: 'black-color-material.jpg', extra: 'black-front-color.jpg', description: '深而中性的柔和黑色，低光泽，暗部仍清楚保留横向羽绒格、缝线、拉链和面料层次；不得偏藏蓝、偏紫、漂成炭灰或压成无细节死黑。黑色款胸标按实拍呈浅灰色山峰及 Since 1999。' },
]) {
  const prompt = colorPrompt(color.label, color.outputName, color.description);
  await runTask(manifest, { id: color.id, phase: 'color', model: gpt, volume: 'reference', operation: 'repair', prompt, repairInstruction: `只把浅海蓝外层面料、同色缝线、帽体、中央拉链和两侧口袋拉链全部换成参考图的${color.label}；黑色针织内袖口保持黑色；结构、绗线、口袋、材质、构图、光影和背景完全不变。黑色款胸标颜色按黑色实拍变为浅灰，樱花粉款胸标保持黑色。`, productName: `${sku} ${color.outputName} 严格换色`, outputStem: path.join(root, `${color.outputName}_正面静物白底_4K`), references: async () => [
    [H1reuse, 'target', 'front'], [ref(color.front), 'product', 'front'], [ref(color.detail), 'material', 'detail'], [ref(color.extra), 'detail', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
}
manifest.finishedAt = new Date().toISOString();
await saveManifest(manifest);
console.log(`DONE ${root}`);
