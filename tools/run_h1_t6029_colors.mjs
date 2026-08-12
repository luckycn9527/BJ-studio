import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X260247818FWXT';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const stagesDir = path.join(root, '03-H1-stages');
const manifestPath = path.join(tasksDir, 'manifest.json');
const prepareScript = 'D:\\workspace\\BJ-studio\\tools\\prepare_h1_t6029_refs.py';
const python = 'C:\\Users\\admin\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const productFacts = `目标商品是 ${sku} 儿童短款连帽羽绒服。结构事实严格来自参考实拍：直身略宽松、下摆至臀部上方，肩线自然；固定式大体积充绒帽与高领相连，正面静物时帽子必须完整、自然地向后放下，形成一个连续平滑的弧形帽口并贴在肩颈后方，只显示真实帽体边缘与内侧，严禁生成肩膀两侧分离的三角翻片、耳朵状垂片、披肩片、拆卸片或多层假帽子。中央为从领口到下摆完整可见的黑色拉链及黑色窄拉链带，不得增加挡风门襟、按扣或遮盖拉链；左右为斜向黑色拉链口袋，位置、角度、长度、拉头和黑色嵌条完全一致，禁止改成无拉链袋、贴袋或竖袋。衣身、后背和袖子为同款宽幅横向充绒分区，绗线数量、位置以及与拉链、口袋、袖窿的交接严格不变；直筒袖口，左右均有实拍可见的黑色针织内袖口，露出长度一致；直下摆。固定标识只有画面右侧上臂一枚同色系圆形山峰章，外圈、山峰图形、位置、尺寸与实拍一致；禁止增加胸标、下摆织唛、另一侧袖标、额外文字或装饰，禁止镜像、移位、重写或伪造标识。颜色、绗线、帽领、口袋、拉链、袖章、内袖口、面料、版型和全部服装细节必须与原图完全一致。`;
const colorFacts = '灰色是极浅、低饱和的冷中性雾灰，带非常轻微的蓝灰/淡紫灰底调，明确比纯白更深，但不得偏米白、偏粉、偏绿或变成银色；中性白光下必须与灰色实拍综合色一致，不能被纯白背景曝光漂白。';
const cleanOutput = '只输出一件无人、无人台、无衣架、无支架、无人体痕迹的完整正面静物商品。镜头严格正视，商品居中、左右自然对称，主体约占画面 74%，完整显示帽领、双袖、黑色内袖口和下摆，四周安全留白，纯白 #FFFFFF 零阴影背景，无额外文字、无水印、无道具、无拼图、无裁切。';

const prompts = {
  B: `H1 阶段 B：把灰色原始实拍建立为写实产品摄影 × 轻度 3D 雕塑感的正面白底结构初稿，绝不重新设计商品。第 1 张是正面关闭状态、衣长、绗线、黑色主拉链、口袋、袖章、内袖口和灰色的最高依据；第 2 张复核侧前轮廓、帽领厚度、斜向拉链口袋和袖章；第 3 张复核后背分区、完整帽体和短款比例；第 4 张复核戴帽状态的帽片、帽口、高领连接及黑色内袖口；第 5 张只示范静物图里“帽子完全向后放下、在高领后形成低矮连续弧形”的摆放方式，禁止复制第 5 张的衣长、绗线、口袋、颜色或标识。${productFacts} 最终画面绝对不能看到竖起、戴起或正面张开的帽口；帽顶必须位于高领后方，只在领后和肩颈两侧露出低矮连续帽体。禁止把帽子拆成左右肩部翻片。${colorFacts} 面料为平整柔软的高密轻量防风尼龙，低光泽到轻微缎面光泽，大面干净，缝线附近只有少量自然收紧微褶；禁止塑料感、油蜡感、云雾斑、粗织纹和过亮高光。${cleanOutput}`,
  D1: `H1 阶段 D1：第 1 张是刚生成的灰色正面结构母版，锁定其正面构图、主体大小、短款外轮廓、肩宽、袖长、完整连帽与高领、黑色主拉链、斜向黑色拉链口袋、横向分区、袖章、黑色内袖口和下摆。第 2–5 张灰色实拍复核真实结构、灰色、面料、帽领连接和侧面厚度。${productFacts} 仅在现有分区内部把羽绒填充提升一个克制可见等级：绗线位置完全不动，压线形成窄而自然的凹槽，格子中心宽柔隆起；不得增删、合并或移动绗线，不得改变衣长、肩宽、袖型、主拉链、口袋、帽领、袖章或内袖口。${colorFacts} 真实轻量尼龙，宽柔低对比高光，沿缝线仅少量受力微褶。${cleanOutput}`,
  N2: `H1 阶段 N2：把第 1 张灰色 D1 结构母版表现为真实高端电商相机棚拍，只探索真实尼龙反光、自然微褶、缝线收紧和相机质感，不承担最终结构。第 1 张锁定构图、比例、帽领、衣长、主拉链、口袋、绗线、袖章、内袖口和蓬松度；第 2、6 张复核同款结构；第 3–5 张只提供灰色真实面料、颜色、缝线、袖章和摄影质感。${productFacts} ${colorFacts} 面料平整柔软、低光泽，微褶少量、不规则且符合缝制受力。删除云雾斑、蜡感、塑料高光、假织纹、颗粒喷涂、过度柔焦和过度锐化。若材质真实感与第 1 张结构冲突，优先保持第 1 张。${cleanOutput}`,
  H1: `H1 最终阶段：执行严格的“结构母版 + 真实材质参考”混合结构回收。第 1 张 D1 是唯一结构母版，决定最终构图、主体大小、短款外轮廓、完整连帽与高领、肩宽、袖型、黑色主拉链、横向绗线、斜向黑色拉链口袋、同色圆形袖章、黑色内袖口和下摆；最终结构必须与第 1 张一致。第 2 张 Nano Pro 结果只能提供自然尼龙反光、不规则微褶、真实缝线收紧和相机质感，禁止复制其可能漂移的结构、标识或构图。第 3、4 张是真实灰色面料裁片，为材质和颜色最高依据；第 5、6 张复核真实正面结构、帽领、拉链、口袋和袖章。${productFacts} ${colorFacts} 把第 1 张可能存在的 AI 云雾斑、粉状蜡感和涂抹感替换为真实高密轻量防风尼龙；大面平顺、柔软、低光泽，少量受力微褶。保持第 1 张蓬松度和绗线浮雕，绝不压扁、扩大羽绒格或移动绗线。输出前逐项核对完整帽体、结构、袖章、黑色内袖口、颜色与材质。${cleanOutput}`,
};

function colorPrompt(label, outputName, description) {
  return `严格换色任务：把第 1 张灰色 H1 最终静物图换成第 2–4 张实拍色块所示的“${label}”（商品颜色名：${outputName}）。第 1 张是唯一结构、构图和材质母版；必须保持它的正面视角、画面位置、主体大小、外轮廓、短款衣长、完整连帽与高领、黑色主拉链、横向绗线、羽绒格体积、斜向黑色拉链口袋、袖口、黑色内袖口、下摆、光影和纯白背景完全不变。第 2–4 张只负责提供综合色相、明度、饱和度及同色缝线、帽体和同色圆形袖章的颜色，禁止继承人物、姿势、背景、形变或遮挡。只改外层面料、同色缝线与同色袖章颜色；黑色主拉链、黑色口袋拉链、黑色内袖口和五金保持原样，袖章图形、位置、尺寸不得重写、增删、镜像或移位。颜色标准：${description} 必须逐图匹配实拍在中性白光下的真实颜色，不能被白底曝光漂白。${cleanOutput}`;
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
try { await fs.access(path.join(refsDir, 'gray-front-primary.jpg')); } catch { runPython([refsDir]); }
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch { manifest = { sku, workflow: 'H1 B -> D1 -> N2 -> H1 -> color repair', createdAt: new Date().toISOString(), tasks: [] }; }
const ref = name => path.join(refsDir, name);
const gpt = 'gpt-image-2-image-to-image';
const nano = 'nano-banana-pro';

const B = await runTask(manifest, { id: 'B-gray-structure-v2-hood-down', phase: 'B', model: gpt, volume: 'balanced', prompt: prompts.B, productName: `${sku} 灰色 H1-B 结构初稿 帽子放下`, outputStem: path.join(stagesDir, 'B-v2-灰色-帽子放下结构初稿'), references: async () => [
  [ref('gray-front-primary.jpg'), 'product', 'front'], [ref('gray-left-front.jpg'), 'product', 'left'], [ref('gray-back.jpg'), 'product', 'back'], [ref('gray-hood-detail.jpg'), 'detail', 'front'], [ref('hood-down-layout-style.jpg'), 'style', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const Breuse = await reuseImage(B.output.file, 'B-v2');

const D1 = await runTask(manifest, { id: 'D1-gray-master-v2-hood-down', phase: 'D1', model: gpt, volume: 'plumper', prompt: prompts.D1, productName: `${sku} 灰色 H1-D1 帽子放下结构蓬松母版`, outputStem: path.join(stagesDir, 'D1-v2-灰色-帽子放下结构蓬松母版'), references: async () => [
  [Breuse, 'product', 'front'], [ref('gray-front-primary.jpg'), 'product', 'front'], [ref('gray-left-front.jpg'), 'product', 'left'], [ref('gray-back.jpg'), 'product', 'back'], [ref('gray-hood-detail.jpg'), 'detail', 'front'], [ref('hood-down-layout-style.jpg'), 'style', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const D1reuse = await reuseImage(D1.output.file, 'D1-v2');

const N2 = await runTask(manifest, { id: 'N2-gray-material-v2-hood-down', phase: 'N2', model: nano, volume: 'reference', prompt: prompts.N2, productName: `${sku} 灰色 H1-N2 帽子放下真实材质方向`, outputStem: path.join(stagesDir, 'N2-v2-灰色-帽子放下真实材质方向'), references: async () => [
  [D1reuse, 'product', 'front'], [ref('gray-front-primary.jpg'), 'product', 'front'], [ref('gray-material-front-baffle.jpg'), 'material', 'detail'], [ref('gray-material-nylon-seam.jpg'), 'material', 'detail'], [ref('gray-badge-pocket-detail.jpg'), 'detail', 'front'], [ref('gray-hood-detail.jpg'), 'detail', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const N2reuse = await reuseImage(N2.output.file, 'N2-v2');

const H1 = await runTask(manifest, { id: 'H1-gray-final-v2-hood-down', phase: 'H1', model: gpt, volume: 'reference', prompt: prompts.H1, productName: `${sku} 灰色 H1 帽子放下最终混合结构回收`, outputStem: path.join(root, '灰色_正面静物白底_H1_4K'), references: async () => [
  [D1reuse, 'product', 'front'], [N2reuse, 'material', 'detail'], [ref('gray-material-nylon-seam.jpg'), 'material', 'detail'], [ref('gray-material-front-baffle.jpg'), 'material', 'detail'], [ref('gray-front-primary.jpg'), 'product', 'front'], [ref('gray-badge-pocket-detail.jpg'), 'detail', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });

if (process.env.H1_BASE_ONLY === '1') { manifest.baseFinishedAt = new Date().toISOString(); await saveManifest(manifest); console.log(`BASE_DONE ${H1.output.file}`); process.exit(0); }

const H1reuse = await reuseImage(H1.output.file, 'H1');
for (const color of [
  { id: 'COLOR-miss-pink', label: '实拍浅粉色', outputName: '密斯粉', front: 'pink-front.jpg', detail: 'pink-color-swatch.jpg', description: '极浅、低饱和、柔和干净的浅粉色，带轻微冷粉/淡紫粉底调；不得偏白、偏灰、偏橙、偏肉色或变成高饱和糖果粉。' },
  { id: 'COLOR-prussian-bright-blue', label: '实拍亮蓝色', outputName: '普鲁士蓝', front: 'blue-front.jpg', detail: 'blue-color-swatch.jpg', description: '颜色只能按实拍色块理解：高明度、中高饱和、偏冷的清澈亮正蓝，接近明亮天蓝；绝对不得根据“普鲁士蓝”名称生成深蓝、海军蓝、蓝紫或暗蓝。' },
  { id: 'COLOR-black', label: '实拍黑色', outputName: '黑色', front: 'black-front.jpg', detail: 'black-color-swatch.jpg', description: '深而柔和的中性黑，低光泽且暗部保留羽绒格层次；不得偏藏蓝、偏紫、漂成炭灰或压成无细节死黑。' },
]) {
  const prompt = colorPrompt(color.label, color.outputName, color.description);
  await runTask(manifest, { id: color.id, phase: 'color', model: gpt, volume: 'reference', operation: 'repair', prompt, repairInstruction: `只把灰色外层面料、同色缝线、帽体和同色圆形袖章换成参考图的${color.label}；黑色主拉链、黑色口袋拉链、黑色内袖口和五金保持原样；结构、完整帽体、绗线、口袋、材质、构图、光影和背景完全不变。`, productName: `${sku} ${color.outputName} 严格换色`, outputStem: path.join(root, `${color.outputName}_正面静物白底_4K`), references: async () => [
    [H1reuse, 'target', 'front'], [ref(color.front), 'product', 'front'], [ref(color.detail), 'material', 'detail'], [ref(color.detail), 'detail', 'left'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
}
manifest.finishedAt = new Date().toISOString();
await saveManifest(manifest);
console.log(`DONE ${root}`);
