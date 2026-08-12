import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602418040FWXT';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const stagesDir = path.join(root, '03-H1-stages');
const manifestPath = path.join(tasksDir, 'manifest.json');
const prepareScript = 'D:\\workspace\\BJ-studio\\tools\\prepare_h1_t6014_refs.py';
const python = 'C:\\Users\\admin\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const productFacts = `目标商品是 ${sku} 儿童中长款连帽羽绒服，所有结构事实严格来自同品号实拍。版型为直身略宽松，中长衣长覆盖臀部并到大腿上段，肩线自然，前后衣长和下摆轮廓按原图。固定式充绒连帽与高领相连，帽里为黑色；无人静物正面时帽子必须完整自然地向后放下，帽顶位于高领后方，只在肩颈后露出低矮、宽阔、连续的圆弧帽体和少量黑色帽里，严禁生成肩部三角翻片、耳朵状垂片、披肩片、拆卸片、多层假帽，严禁帽子竖起、戴起或向正面张开。中央是从高领到下摆完整可见的同衣身颜色拉链，窄拉链带、链齿和拉头按实拍同色，禁止增加挡风门襟、按扣或遮住拉链。左右下前身各一只无拉链的近竖向嵌线插袋：袋口是一条细长同色矩形嵌条，顶部各有一个同色小方形加固片及清楚的交叉 X 形车线；袋口位置、长度、宽度、角度和加固线严格按原图，严禁改成拉链袋、斜插袋、贴袋、大翻盖袋或删除顶部 X 线。衣身和袖子为同款宽幅横向充绒分区，正面分区数量、压线位置及其与主拉链、口袋和袖窿的交接严格不变。袖口是实拍所示的简洁直筒同色外袖口，内侧仅可见少量黑色里料，禁止增加黑色针织罗纹内袖口。固定标识只有画面右侧上臂一枚黑灰色圆形袖章，外圈文字为 SNOW KIDS / SINCE 1999，中央为山峰波浪图形；位置、大小、比例和图文按实拍，禁止增加胸标、另一侧袖章、下摆织唛、额外文字或装饰，禁止镜像、移位或改写。`;
const colorFacts = '藏青色是深而清晰、略带轻微蓝紫底调的浓郁海军蓝，实拍在中性棚拍光下仍明确可见蓝色而不是黑色；不得偏黑、偏灰、偏紫、偏亮钴蓝、偏群青或变成高饱和电光蓝。中央拉链、口袋嵌条、缝线和外袖口随衣身保持同一藏青综合色。';
const materialFacts = '面料为平整、柔软、细腻的高密轻量防风尼龙，低光泽到极轻微缎面光泽，大面颜色均匀，呈宽、柔、低对比的漫射亮部；压线和针迹细、连续、整齐、低对比，绗线凹槽窄而自然，缝线附近仅有少量短、浅、不规则的真实收紧微褶。禁止云雾斑、纵向涂抹明暗、深浅水波、粉蜡感、油膜感、塑料壳感、粗颗粒、皱纸感、密集碎褶、规则锯齿收缩、鱼骨状皱纹、机械重复波纹、深沟槽和过度锐化；也不得磨成无细节的 CGI 平面。';
const cleanOutput = '只输出一件无人、无人台、无衣架、无支架、无人体痕迹的完整正面静物商品。镜头严格正视，商品居中、左右自然对称，主体约占画面 72%，完整显示帽领、双袖、袖章、两只口袋和中长下摆，四周安全留白；纯白 #FFFFFF 零阴影背景，无额外文字、无水印、无道具、无拼图、无裁切。';

const prompts = {
  B: `H1 阶段 B：将藏青色原始实拍建立为写实产品摄影 × 轻度 3D 雕塑感的正面白底结构初稿，绝不重新设计商品。第 1 张正面关闭图是中长衣长、直身外轮廓、横向分区、同色主拉链、无拉链嵌线口袋和藏青色的最高依据；第 2 张复核侧前轮廓、口袋顶部方框 X 加固线、袖章、帽领厚度和真实蓬松度；第 3 张复核主拉链、藏青面料、缝线和黑色帽里；第 4 张复核完整帽片、帽口、高领连接、面料和袖章；第 5 张胡桃卡其后视图只复核同品号后背分区、中长比例和完整帽体，禁止继承颜色；第 6 张只示范静物中帽子向后放下的低矮连续圆弧摆法，禁止复制它的衣长、颜色、口袋、绗线或标识。${productFacts} 最终画面绝不能看到竖起、戴起或向正面张开的帽口。${colorFacts} ${materialFacts} ${cleanOutput}`,
  D1: `H1 阶段 D1：第 1 张是刚生成的藏青色正面结构母版，锁定其构图、主体大小、中长直身轮廓、肩宽、袖长、帽子向后放下的完整连帽与高领、同色主拉链、两只无拉链竖向嵌线口袋及顶部方框 X 加固线、横向分区、画面右侧圆形袖章、直筒袖口和下摆。第 2–6 张同品号实拍复核真实结构、藏青色、面料、缝线、帽领连接、口袋、袖章和侧面厚度。${productFacts} 仅在现有分区内部把羽绒填充提升一个克制可见等级：压线位置完全不动，凹槽窄而自然，格子中心宽柔隆起；不得增删、合并或移动绗线，不得改变衣长、肩宽、袖型、拉链、口袋、帽领、袖章或袖口。${colorFacts} ${materialFacts} ${cleanOutput}`,
  N2: `H1 阶段 N2：把第 1 张藏青色 D1 结构母版表现为真实高端电商相机棚拍，只探索真实轻量尼龙反光、克制自然微褶、细连续压线和相机质感，不承担最终结构。第 1 张锁定构图、比例、帽领、中长衣长、同色主拉链、无拉链嵌线口袋及 X 加固线、绗线、袖章、袖口和蓬松度；第 2 张复核同款正面结构；第 3、4 张是藏青色真实面料、缝线、帽领和反光的最高依据；第 5 张复核口袋与袖章。${productFacts} ${colorFacts} ${materialFacts} 若材质探索与第 1 张结构冲突，优先保持第 1 张。${cleanOutput}`,
  H1: `H1 最终阶段：执行严格的“结构母版 + 真实材质参考”混合结构回收。第 1 张 D1 是唯一结构母版，决定最终构图、主体大小、中长直身轮廓、帽子向后放下的完整连帽与高领、肩宽、袖型、同色主拉链、横向绗线、两只无拉链竖向嵌线口袋及顶部方框 X 加固线、画面右侧圆形袖章、直筒袖口和下摆，最终结构必须与第 1 张一致。第 2 张 Nano Pro 结果只能提供真实尼龙宽柔反光、少量不规则微褶、细连续缝线和相机质感，禁止复制其可能漂移的结构、标识或构图。第 3、4 张是真实藏青面料与缝线裁片，为材质、颜色和针迹最高依据；第 5、6 张复核同品号正面结构、口袋、袖章、拉链和帽领。${productFacts} ${colorFacts} ${materialFacts} 把第 1 张可能存在的 AI 云雾斑、涂抹感、规则锯齿褶和过重压线替换为干净均匀的真实轻量尼龙与细浅针迹；保持第 1 张蓬松度和绗线浮雕，绝不压扁、扩大羽绒格或移动绗线。输出前逐项核对完整帽体、中长比例、无拉链口袋、X 加固线、袖章、同色主拉链、颜色、面料和缝线。${cleanOutput}`,
};

const materialRepairPrompt = `对第 1 张当前藏青色 H1 正面静物图执行一次严格、克制的“面料质感 + 缝线细节”最终精修，只允许修改面料表面反光、综合色均匀度、微褶、压线凹槽和针迹呈现，不是重新生成商品。第 2 张同品号完整藏青实拍、第 3、4 张真实局部裁片对颜色、面料、压线和缝线拥有最高权重；第 5 张只复核嵌线口袋顶部方框 X 加固线与圆形袖章。

当前问题是衣身大面仍有少量 AI 云雾式深浅斑和纵向涂抹明暗，部分横向压线附近收缩略显规则和偏重。必须恢复为实拍的平整、柔软、细腻高密轻量防风尼龙：综合色均匀，低光泽到极轻微缎面光泽，大面只有宽、柔、低对比的真实漫射亮部；线迹细、连续、整齐、低对比，凹槽窄而自然，只在少量受力点保留短、浅、不规则微褶。删除云雾斑、粉蜡感、水波斑、规则锯齿褶、鱼骨皱缩、机械重复波纹和深沟槽，不得磨成无细节 CGI 平面。

${productFacts} ${colorFacts} ${materialFacts}

第 1 张是唯一结构与构图母版。正面视角、主体大小、中长直身轮廓、帽子向后放下的完整帽体和黑色帽里、肩宽、袖型、衣长、中央同色拉链、两只无拉链竖向嵌线口袋、顶部方框 X 加固线、全部横向绗线数量与位置、每格蓬松体积、画面右侧圆形 SNOW KIDS / SINCE 1999 袖章、直筒袖口、下摆、纯白背景和零阴影全部不变。编辑范围最小化，不移动或重画任何结构、拉链、口袋、绗线、袖章和文字。${cleanOutput}`;

function colorPrompt(label, outputName, description) {
  return `严格换色任务：把第 1 张藏青色 H1 最终静物图换成第 2–4 张同品号实拍所示的“${label}”（商品颜色名：${outputName}）。第 1 张是唯一结构、构图、材质和缝线母版；必须保持它的正面视角、画面位置、主体大小、中长直身外轮廓、帽子向后放下的完整连帽与高领、横向绗线、羽绒格体积、两只无拉链竖向嵌线口袋、顶部方框 X 加固线、画面右侧圆形袖章、直筒袖口、下摆、光影和纯白背景完全不变。第 2–4 张只负责提供综合色相、明度、饱和度和该色真实尼龙质感，禁止继承人物、姿势、背景、形变或遮挡。换色覆盖外层面料、同色缝线、帽体外侧、中央拉链带/链齿/拉头、口袋嵌条和外袖口；黑色帽里与黑灰色圆形袖章保持原样，袖章图文、位置、尺寸不得重写、增删、镜像或移位。颜色标准：${description} ${materialFacts} 必须完整继承第 1 张优化后的平整面料、细连续低对比压线和少量自然微褶，绝不能重新出现云雾斑、粉蜡感或规则锯齿皱缩。${cleanOutput}`;
}

function lusterPrompt(colorName, colorDescription) {
  return `对第 1 张当前${colorName}正面静物图执行严格、克制的“真实面料质感 + 光泽”精修。只允许修改外层面料及同色辅料的表面反射、综合色均匀度、微观质感和极少量自然微褶，不是重新生成商品。第 2 张同品号完整实拍与第 3、4 张真实局部裁片对${colorName}颜色、面料和光泽拥有最高权重。

当前结果的明确问题：整体反射响应太弱、过度哑光，表面像粉蜡、磨砂涂层或被柔焦磨平；衣身、袖子和帽体的大面还残留轻微云雾状深浅斑与涂抹感，缺少实拍高密轻尼龙在中性棚拍光下沿肩胸、帽体和袖子形成的宽柔缎面亮带。必须纠正。

真实面料是平整、柔软、细腻的高密轻量防风尼龙塔夫：低到中低光泽、轻微缎面感，不是完全消光。光泽必须有明确但柔和的方向性——受光的大面呈宽、连续、低对比的柔亮区域，转折处和羽绒格边缘有自然渐变，暗部仍保留颜色与面料层次；表面应显得轻薄、顺滑、细腻、真实可触。提高光泽但严禁油蜡湿亮、塑料膜、PVC、皮革、金属、镜面、硬白高光或过曝。删除粉感、灰雾、粉笔感、云雾斑、水波斑、颗粒喷涂、纵向涂抹和无方向的死哑光。

颜色必须继续按实拍保持：${colorDescription} 不能因提亮光泽而漂白、偏灰、偏色或提高整体饱和度；高光区只是同一颜色的自然柔亮版本，阴影区仍清楚有色。中央同色拉链、口袋嵌条、同色缝线和外袖口与衣身保持综合色协调；黑色帽里和黑灰圆形袖章保持原样。

线迹与压线保持细、连续、整齐、低对比，凹槽窄而自然；只保留实拍缝线附近少量短浅不规则微褶，禁止规则锯齿收缩、鱼骨皱纹、密集机械波纹和深沟槽。

${productFacts}

第 1 张是唯一结构、构图和蓬松度母版。严格锁定正面视角、主体大小、中长直身轮廓、完整帽体和黑色帽里、肩宽、袖型、衣长、中央拉链、两只无拉链竖向嵌线口袋、顶部方框 X 加固线、全部横向绗线数量与位置、每格羽绒体积、画面右侧圆形 SNOW KIDS / SINCE 1999 袖章、袖口、下摆、纯白背景和零阴影。禁止移动、增删或重画任何结构、拉链、口袋、绗线、袖章和文字。输出前先对照第 2–4 张检查面料光泽，再对照第 1 张确认结构完全不变。${cleanOutput}`;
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
    const created = await apiJson('POST', `${api}/tasks`, { mode: 'white', operation: config.operation || 'generate', repairInstruction: config.repairInstruction || '', view: 'front', productName: config.productName, sku: `${sku}-${config.id}`, model: config.model, resolution: '4K', aspectRatio: '3:4', outputFormat: 'png', garmentStructure: 'reference', garmentVolume: config.volume, whiteSubjectScale: '72', prompt: config.prompt, images: await imagePayload(references) });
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
try { await fs.access(path.join(refsDir, 'navy-front-primary.jpg')); } catch { runPython([refsDir]); }
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch { manifest = { sku, workflow: 'H1 B -> D1 -> N2 -> H1 -> color repair', createdAt: new Date().toISOString(), tasks: [] }; }
const ref = name => path.join(refsDir, name);
const gpt = 'gpt-image-2-image-to-image';
const nano = 'nano-banana-pro';

const B = await runTask(manifest, { id: 'B-navy-structure-v1', phase: 'B', model: gpt, volume: 'balanced', prompt: prompts.B, productName: `${sku} 藏青色 H1-B 结构初稿`, outputStem: path.join(stagesDir, 'B-藏青色-结构初稿'), references: async () => [
  [ref('navy-front-primary.jpg'), 'product', 'front'], [ref('navy-left-front.jpg'), 'product', 'left'], [ref('navy-collar-material-detail.jpg'), 'detail', 'front'], [ref('navy-hood-profile.jpg'), 'detail', 'left'], [ref('khaki-back.jpg'), 'product', 'back'], [ref('hood-down-layout-style.jpg'), 'style', 'front'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const Breuse = await reuseImage(B.output.file, 'B');

const D1 = await runTask(manifest, { id: 'D1-navy-master-v1', phase: 'D1', model: gpt, volume: 'plumper', prompt: prompts.D1, productName: `${sku} 藏青色 H1-D1 结构蓬松母版`, outputStem: path.join(stagesDir, 'D1-藏青色-结构蓬松母版'), references: async () => [
  [Breuse, 'product', 'front'], [ref('navy-front-primary.jpg'), 'product', 'front'], [ref('navy-left-front.jpg'), 'product', 'left'], [ref('navy-collar-material-detail.jpg'), 'detail', 'front'], [ref('navy-hood-profile.jpg'), 'detail', 'left'], [ref('khaki-back.jpg'), 'product', 'back'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const D1reuse = await reuseImage(D1.output.file, 'D1');

const N2 = await runTask(manifest, { id: 'N2-navy-material-v1', phase: 'N2', model: nano, volume: 'reference', prompt: prompts.N2, productName: `${sku} 藏青色 H1-N2 真实材质方向`, outputStem: path.join(stagesDir, 'N2-藏青色-真实材质方向'), references: async () => [
  [D1reuse, 'product', 'front'], [ref('navy-front-primary.jpg'), 'product', 'front'], [ref('navy-material-baffle-seam.jpg'), 'material', 'detail'], [ref('navy-hood-material-detail.jpg'), 'material', 'detail'], [ref('navy-pocket-badge-detail.jpg'), 'detail', 'left'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
const N2reuse = await reuseImage(N2.output.file, 'N2');

const H1 = await runTask(manifest, { id: 'H1-navy-final-v1', phase: 'H1', model: gpt, volume: 'reference', prompt: prompts.H1, productName: `${sku} 藏青色 H1 最终混合结构回收`, outputStem: path.join(root, '藏青色_正面静物白底_H1_4K'), references: async () => [
  [D1reuse, 'product', 'front'], [N2reuse, 'material', 'detail'], [ref('navy-material-baffle-seam.jpg'), 'material', 'detail'], [ref('navy-hood-material-detail.jpg'), 'material', 'detail'], [ref('navy-front-primary.jpg'), 'product', 'front'], [ref('navy-pocket-badge-detail.jpg'), 'detail', 'left'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });

const H1preRepairReuse = await reuseImage(H1.output.file, 'H1-pre-material-repair');
const H1R = await runTask(manifest, { id: 'H1R-navy-material-stitch-final-v2', phase: 'H1R', model: gpt, volume: 'reference', operation: 'repair', prompt: materialRepairPrompt, repairInstruction: '只修复藏青色面料质感与缝线细节：删除大面云雾斑和纵向涂抹明暗，恢复原图平整、均匀、低光泽的高密轻尼龙；删除规则锯齿收缩和偏重压线，恢复细、连续、低对比针迹及少量短浅微褶。结构、颜色、拉链、无拉链嵌线口袋、X 加固线、袖章、帽领、蓬松度、构图和白底全部不变。', productName: `${sku} 藏青色 H1 材质缝线最终精修`, outputStem: path.join(root, '藏青色_正面静物白底_H1_4K'), references: async () => [
  [H1preRepairReuse, 'target', 'front'], [ref('navy-front-primary.jpg'), 'product', 'front'], [ref('navy-material-baffle-seam.jpg'), 'material', 'detail'], [ref('navy-hood-material-detail.jpg'), 'material', 'detail'], [ref('navy-pocket-badge-detail.jpg'), 'detail', 'left'],
].map(([file, role, referenceView]) => ({ file, role, referenceView })) });

if (process.env.H1_BASE_ONLY === '1') { manifest.baseFinishedAt = new Date().toISOString(); await saveManifest(manifest); console.log(`BASE_DONE ${H1R.output.file}`); process.exit(0); }

const H1reuse = await reuseImage(H1R.output.file, 'H1R');
for (const color of [
  { id: 'COLOR-lilac-purple', label: '实拍丁香紫', outputName: '丁香紫', front: 'lilac-front.jpg', detail: 'lilac-color-material.jpg', extra: 'lilac-front-color.jpg', description: '浅而明亮、低到中低饱和、带轻微冷蓝底调的柔和丁香紫/淡薰衣草紫；不得漂成白色、灰色或粉色，不得偏红紫、偏玫粉、偏深紫或变成高饱和荧光紫。' },
  { id: 'COLOR-walnut-khaki', label: '实拍胡桃卡其', outputName: '胡桃卡其', front: 'khaki-front.jpg', detail: 'khaki-color-material.jpg', extra: 'khaki-front-color.jpg', description: '中等明度、低饱和的暖灰棕胡桃卡其色，带柔和灰调和轻微红棕底调；不得偏黄卡其、偏橙、偏粉、偏紫、偏冷灰或变成深咖啡色。' },
  { id: 'COLOR-black', label: '实拍黑色', outputName: '黑色', front: 'black-front.jpg', detail: 'black-color-material.jpg', extra: 'black-front-color.jpg', description: '深而中性的柔和黑色，低光泽，暗部仍清楚保留横向羽绒格、缝线、口袋嵌条、主拉链和轻尼龙层次；不得偏藏蓝、偏紫、漂成炭灰或压成无细节死黑。' },
]) {
  const prompt = colorPrompt(color.label, color.outputName, color.description);
  await runTask(manifest, { id: color.id, phase: 'color', model: gpt, volume: 'reference', operation: 'repair', prompt, repairInstruction: `只把藏青色外层面料、同色缝线、帽体外侧、中央拉链、口袋嵌条和外袖口换成参考图的${color.label}；黑色帽里与黑灰色圆形袖章保持原样；结构、绗线、无拉链口袋、X 加固线、材质、构图、光影和背景完全不变。`, productName: `${sku} ${color.outputName} 严格换色`, outputStem: path.join(root, `${color.outputName}_正面静物白底_4K`), references: async () => [
    [H1reuse, 'target', 'front'], [ref(color.front), 'product', 'front'], [ref(color.detail), 'material', 'detail'], [ref(color.extra), 'detail', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
}

for (const color of [
  { id: 'LUSTER-navy-v1', name: '藏青色', current: '藏青色_正面静物白底_H1_4K.png', front: 'navy-front-primary.jpg', detail: 'navy-material-baffle-seam.jpg', extra: 'navy-hood-material-detail.jpg', description: '深而清晰、略带轻微蓝紫底调的浓郁海军蓝，在暗部仍明确可见蓝色，不得偏黑、偏灰、偏亮钴蓝或偏紫。' },
  { id: 'LUSTER-lilac-v1', name: '丁香紫', current: '丁香紫_正面静物白底_4K.png', front: 'lilac-front.jpg', detail: 'lilac-color-material.jpg', extra: 'lilac-front-color.jpg', description: '浅而明亮、低到中低饱和、带轻微冷蓝底调的柔和丁香紫/淡薰衣草紫，不得漂白、偏灰、偏粉或偏红紫。' },
  { id: 'LUSTER-walnut-khaki-v1', name: '胡桃卡其', current: '胡桃卡其_正面静物白底_4K.png', front: 'khaki-front.jpg', detail: 'khaki-color-material.jpg', extra: 'khaki-front-color.jpg', description: '中等明度、低饱和的暖灰棕胡桃卡其色，带柔和灰调和轻微红棕底调，不得偏黄、偏橙、偏粉、偏紫或偏冷灰。' },
  { id: 'LUSTER-black-v1', name: '黑色', current: '黑色_正面静物白底_4K.png', front: 'black-front.jpg', detail: 'black-color-material.jpg', extra: 'black-front-color.jpg', description: '深而中性的柔和黑色，暗部不压死，高光为自然深炭黑柔亮层次，不得偏藏蓝、偏紫、漂成灰色或出现白色油亮反光。' },
]) {
  await runTask(manifest, { id: color.id, phase: 'luster-repair', model: gpt, volume: 'reference', operation: 'repair', prompt: lusterPrompt(color.name, color.description), repairInstruction: `只修复${color.name}面料质感与光泽：删除粉蜡感、死哑光、云雾斑和涂抹感，恢复原图平整细腻的高密轻尼龙及宽柔、有方向、低对比的轻微缎面反光；严禁油亮和塑料感。结构、绗线、无拉链嵌线袋、X 加固线、拉链、袖章、帽领、颜色、蓬松度、构图和白底全部不变。`, productName: `${sku} ${color.name} 面料质感与光泽精修`, outputStem: path.join(root, `${color.name}_正面静物白底_4K_材质光泽修复`), references: async () => [
    [path.join(root, color.current), 'target', 'front'], [ref(color.front), 'product', 'front'], [ref(color.detail), 'material', 'detail'], [ref(color.extra), 'material', 'detail'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })) });
}
manifest.finishedAt = new Date().toISOString();
await saveManifest(manifest);
console.log(`DONE ${root}`);
