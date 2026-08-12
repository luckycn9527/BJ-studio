import fs from 'node:fs/promises';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602420042FT';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const stagesDir = path.join(root, '03-H1-stages');
const manifestPath = path.join(tasksDir, 'manifest.json');
const prepareScript = 'D:\\workspace\\BJ-studio\\tools\\prepare_h1_t6037_refs.py';
const python = 'C:\\Users\\admin\\.cache\\codex-runtimes\\codex-primary-runtime\\dependencies\\python\\python.exe';
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const productFacts = `目标商品是 ${sku} 儿童短款连帽羽绒服。结构事实严格来自参考实拍：直身略宽松、下摆至臀部附近，肩线自然下落；大体积充绒连帽与高领一体，正面静物时帽子自然向后放下，宽厚帽口在颈后展开，帽片、帽口包边、连接线和高领高度必须按实拍；中央为从领口到下摆完整可见的黑色拉链及黑色窄拉链带，不得增加挡风门襟、按扣或遮盖拉链；左右为斜向黑色拉链口袋，位置、角度、长度、拉头和黑色嵌条完全一致，禁止改成无拉链袋、贴袋或竖袋。衣身、后背和袖子为同款宽幅横向充绒分区，上胸有实拍一致的圆角弧线育克压线；所有绗线数量、位置以及与拉链、口袋、袖窿的交接严格不变；直筒袖口、直下摆。固定标识只保留实拍存在的两处：画面右侧上臂黑白圆形山峰布章，圆环文字为“SNOW KIDS”“SINCE 1999”；画面右侧下摆侧缝有小号黑色竖向织唛，形状、位置和原有字符按实拍。禁止增加胸标、另一侧袖标、额外文字、挂绳、按扣或装饰，禁止镜像、移位、重写或伪造标识。颜色、绗线、帽领、口袋、拉链、标识、面料、版型和全部服装细节必须与原图完全一致。`;
const colorFacts = '天青蓝是低饱和、偏浅的冰川青蓝/浅灰青色，综合色相有明确的淡青蓝与极轻微青绿色底调，但不是白色、银灰、普通粉蓝或高饱和蒂芙尼蓝；中性白光下必须与天青蓝实拍综合色一致，暗面也保持清澈的浅青蓝，不得被白底曝光漂白。';
const cleanOutput = '只输出一件无人、无人台、无衣架、无支架、无人体痕迹的完整正面静物商品。镜头严格正视，商品居中、左右自然对称，主体约占画面 74%，完整显示帽领、双袖和下摆，四周安全留白，纯白 #FFFFFF 零阴影背景，无额外文字、无水印、无道具、无拼图、无裁切。';

const prompts = {
  B: `H1 阶段 B：把天青蓝原始实拍建立为写实产品摄影 × 轻度 3D 雕塑感的正面白底结构初稿，绝不重新设计商品。第 1 张是正面关闭状态、衣长、绗线、黑色主拉链、口袋、袖章、下摆织唛和天青蓝颜色的最高依据；第 2 张复核侧前轮廓、帽领厚度、口袋和袖章；第 3 张复核上胸圆角弧线育克、袖章、缝线与真实面料；第 4 张复核戴帽状态的帽片、帽口和高领连接；第 5 张复核后背分区、帽子背面和短款比例；第 6 张旧天青蓝静物图只辅助无人正面构图及帽子向后放下的摆法，禁止继承其中与实拍冲突的标识文字、绗线或任何细节。${productFacts} ${colorFacts} 面料为平整柔软的高密轻量防风尼龙，低光泽到轻微缎面光泽，大面干净，缝线附近只有少量自然收紧微褶；禁止塑料感、油蜡感、云雾斑、粗织纹和过亮高光。${cleanOutput}`,
  D1: `H1 阶段 D1：第 1 张是刚生成的天青蓝正面结构母版，锁定其正面构图、主体大小、外轮廓、短款衣长、肩宽、袖长、帽体与高领、黑色主拉链、斜向黑色拉链口袋、横向分区、胸部圆角弧线育克、袖口和下摆。第 2–6 张天青蓝实拍复核真实结构、颜色、标识、面料、帽领连接和侧面厚度。${productFacts} 仅在现有分区内部把羽绒填充提升一个克制可见等级：绗线位置完全不动，压线形成窄而自然的凹槽，格子中心宽柔隆起；不得增删、合并或移动绗线，不得改变衣长、肩宽、袖型、主拉链、口袋、帽领、袖章或下摆织唛。${colorFacts} 真实轻量尼龙，宽柔低对比高光，沿缝线仅少量受力微褶。${cleanOutput}`,
  N2: `H1 阶段 N2：把第 1 张天青蓝 D1 结构母版表现为真实高端电商相机棚拍，只探索真实尼龙反光、自然微褶、缝线收紧和相机质感，不承担最终结构。第 1 张锁定构图、比例、帽领、衣长、主拉链、口袋、绗线、标识和蓬松度；第 2、6 张复核同款结构；第 3–5 张只提供天青蓝真实面料、颜色、缝线、袖章和摄影质感。${productFacts} ${colorFacts} 面料平整柔软、低光泽，微褶少量、不规则且符合缝制受力。删除云雾斑、蜡感、塑料高光、假织纹、颗粒喷涂、过度柔焦和过度锐化。若材质真实感与第 1 张结构冲突，优先保持第 1 张。${cleanOutput}`,
  H1: `H1 最终阶段：执行严格的“结构母版 + 真实材质参考”混合结构回收。第 1 张 D1 是唯一结构母版，决定最终构图、主体大小、外轮廓、短款衣长、帽领与帽片、肩宽、袖型、黑色主拉链、横向绗线、胸部圆角弧线育克、斜向黑色拉链口袋、圆形袖章、下摆织唛和下摆；最终结构必须与第 1 张一致。第 2 张 Nano Pro 结果只能提供自然尼龙反光、不规则微褶、真实缝线收紧和相机质感，禁止复制其可能漂移的结构、标识或构图。第 3、4 张是真实天青蓝面料裁片，为材质和颜色最高依据；第 5、6 张复核真实正面结构、帽领、拉链、口袋和固定标识。${productFacts} ${colorFacts} 把第 1 张可能存在的 AI 云雾斑、粉状蜡感和涂抹感替换为真实高密轻量防风尼龙；大面平顺、柔软、低光泽，少量受力微褶。保持第 1 张蓬松度和绗线浮雕，绝不压扁、扩大羽绒格或移动绗线。输出前逐项核对结构、两处标识、颜色与材质。${cleanOutput}`,
};

function colorPrompt(colorName, colorDescription) {
  return `严格换色任务：把第 1 张天青蓝 H1 最终静物图换成第 2–4 张实拍所示的“${colorName}”。第 1 张是唯一结构、构图和材质母版；必须保持它的正面视角、画面位置、主体大小、外轮廓、短款衣长、帽体与高领、帽片、黑色主拉链、横向绗线、羽绒格体积、胸部圆角弧线育克、斜向黑色拉链口袋、袖口、下摆、光影和纯白背景完全不变。第 2–4 张只负责提供 ${colorName} 的综合色相、明度、饱和度及同色缝线、帽片颜色，禁止继承人物、姿势、背景、形变或遮挡。只改外层面料及同色辅料颜色；画面右侧上臂黑白圆形“SNOW KIDS / SINCE 1999”山峰布章、画面右侧下摆黑色竖向织唛、黑色主拉链、黑色口袋拉链及实拍五金颜色全部保持不变，文字必须准确，不得变色、重写、增删、镜像或移位。颜色标准：${colorDescription} 必须与实拍在中性白光下的真实颜色一致，不能被白底曝光漂白。${cleanOutput}`;
}

function materialPrompt(colorName) {
  return `严格材质修复任务：第 1 张是 ${colorName} 当前最终静物图，只允许修复外层面料的表面质感和真实反光，绝对不是重新生成或重新设计服装。第 1 张唯一决定正面构图、主体大小、外轮廓、衣长、帽体与高领、黑色主拉链、横向绗线、羽绒格体积、斜向黑色拉链口袋、袖口、下摆、圆形袖章、黑色竖向织唛、五金、现有综合色和纯白背景，以上全部像素级锁定。第 2–4 张是同一商品 ${colorName} 的真实实拍与面料近景，只提供面料物理质感、反射方式、平整度、缝线收紧和少量受力微褶。

原图面料是平整、细腻、紧密的高密轻量防风尼龙：表面没有可见粗织纹，低光泽至轻微缎面光泽，光线形成宽、柔、连续、干净的高光过渡；大面平顺饱满，仅在绗线、袖窿、帽口、拉链边和弯折受力处出现少量细小自然微褶。必须删除第 1 张目前存在的大片云雾斑、粉蜡感、水彩涂抹、斑驳明暗、揉皱纸感、磨砂绒感、皮革感、油蜡塑料感、橘皮颗粒和过密皱纹。不得把面料做成完全无反光的哑光纸，也不得做成镜面亮塑料。

修复材质时保持 ${colorName} 当前色相、明度和饱和度与同色实拍一致，不得漂白、变灰、变暗或偏色；保持现有羽绒填充体积和每一道绗线的准确位置，不得压扁、扩格、移线或改变光影方向。圆形袖章、黑色竖向织唛、所有文字、黑色拉链、口袋拉链和五金必须原样保留，不得重绘、模糊、变色、镜像或移位。${cleanOutput}`;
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
try { await fs.access(path.join(refsDir, 'sky-front-primary.jpg')); } catch { runPython([refsDir]); }
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch { manifest = { sku, workflow: 'H1 B -> D1 -> N2 -> H1 -> color repair', createdAt: new Date().toISOString(), tasks: [] }; }
const ref = name => path.join(refsDir, name);
const gpt = 'gpt-image-2-image-to-image';
const nano = 'nano-banana-pro';

const B = await runTask(manifest, {
  id: 'B-sky-blue-structure', phase: 'B', model: gpt, volume: 'balanced', prompt: prompts.B,
  productName: `${sku} 天青蓝 H1-B 结构初稿`, outputStem: path.join(stagesDir, 'B-天青蓝-结构初稿'),
  references: async () => [
    [ref('sky-front-primary.jpg'), 'product', 'front'], [ref('sky-left-front.jpg'), 'product', 'left'],
    [ref('sky-badge-material-detail.jpg'), 'detail', 'front'], [ref('sky-hood-detail.jpg'), 'detail', 'front'],
    [ref('sky-back.jpg'), 'product', 'back'], [ref('old-static-style.jpg'), 'style', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const Breuse = await reuseImage(B.output.file, 'B');

const D1 = await runTask(manifest, {
  id: 'D1-sky-blue-master', phase: 'D1', model: gpt, volume: 'plumper', prompt: prompts.D1,
  productName: `${sku} 天青蓝 H1-D1 结构蓬松母版`, outputStem: path.join(stagesDir, 'D1-天青蓝-结构蓬松母版'),
  references: async () => [
    [Breuse, 'product', 'front'], [ref('sky-front-primary.jpg'), 'product', 'front'], [ref('sky-left-front.jpg'), 'product', 'left'],
    [ref('sky-badge-material-detail.jpg'), 'detail', 'front'], [ref('sky-hood-detail.jpg'), 'detail', 'front'], [ref('sky-back.jpg'), 'product', 'back'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const D1reuse = await reuseImage(D1.output.file, 'D1');

const N2 = await runTask(manifest, {
  id: 'N2-sky-blue-material', phase: 'N2', model: nano, volume: 'reference', prompt: prompts.N2,
  productName: `${sku} 天青蓝 H1-N2 真实材质方向`, outputStem: path.join(stagesDir, 'N2-天青蓝-真实材质方向'),
  references: async () => [
    [D1reuse, 'product', 'front'], [ref('sky-front-primary.jpg'), 'product', 'front'],
    [ref('sky-material-front-baffle.jpg'), 'material', 'detail'], [ref('sky-material-nylon-seam.jpg'), 'material', 'detail'],
    [ref('sky-badge-construction.jpg'), 'detail', 'front'], [ref('sky-hood-detail.jpg'), 'detail', 'front'],
  ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
});
const N2reuse = await reuseImage(N2.output.file, 'N2');

const H1 = await runTask(manifest, {
  id: 'H1-sky-blue-final', phase: 'H1', model: gpt, volume: 'reference', prompt: prompts.H1,
  productName: `${sku} 天青蓝 H1 最终混合结构回收`, outputStem: path.join(root, '天青蓝_正面静物白底_H1_4K'),
  references: async () => [
    [D1reuse, 'product', 'front'], [N2reuse, 'material', 'detail'], [ref('sky-material-nylon-seam.jpg'), 'material', 'detail'],
    [ref('sky-material-front-baffle.jpg'), 'material', 'detail'], [ref('sky-front-primary.jpg'), 'product', 'front'], [ref('sky-badge-construction.jpg'), 'detail', 'front'],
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
  { id: 'COLOR-prussian-blue-bright-v2', name: '实拍亮蓝色', outputName: '普鲁士蓝', front: 'prussian-bright-blue-front-fabric.jpg', detail: 'prussian-bright-blue-side-fabric.jpg', description: '颜色只能逐像素理解第 2–4 张实拍面料色块：高明度、中高饱和、偏冷的清澈亮正蓝，接近明亮天蓝；绝对不得根据“普鲁士蓝”名称生成深色，不得变成深蓝、海军蓝、蓝紫、暗蓝或荧光蓝。最终综合色的明度和饱和度必须与色块一致。' },
  { id: 'COLOR-purple-sauce-red', name: '紫酱红', front: 'red-front.jpg', detail: 'red-color-detail.jpg', description: '实拍中的紫酱红是中深明度、低到中等饱和的成熟莓果酒红，带清晰紫红底调；不得偏棕、偏橙、偏亮玫红或变成黑紫。' },
  { id: 'COLOR-black', name: '黑色', front: 'black-front.jpg', detail: 'black-open-detail.jpg', description: '实拍中的黑色是深而柔和的中性黑，表面低光泽且暗部保留羽绒格层次；不得偏藏蓝、偏紫、漂成炭灰或压成无细节死黑。' },
]) {
  const prompt = colorPrompt(color.name, color.description);
  await runTask(manifest, {
    id: color.id, phase: 'color', model: gpt, volume: 'reference', operation: 'repair', prompt,
    repairInstruction: `只把天青蓝换成${color.name}，综合色相及同色缝线和帽体严格按商品原图；黑白圆形袖章、下摆黑色织唛、黑色主拉链、黑色口袋拉链和五金保持原样；结构、绗线、口袋、材质、构图、光影和背景完全不变。`,
    productName: `${sku} ${color.outputName || color.name} 严格换色`, outputStem: path.join(root, `${color.outputName || color.name}_正面静物白底_4K`),
    references: async () => [
      [H1reuse, 'target', 'front'], [ref(color.front), 'product', 'front'], [ref(color.detail), 'material', 'detail'], [ref(color.detail), 'detail', 'left'],
    ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
  });
}

for (const material of [
  { id: 'MATERIAL-sky-blue-v2', name: '天青蓝', file: '天青蓝_正面静物白底_H1_4K.png', full: 'sky-badge-material-detail.jpg', crop1: 'sky-material-front-baffle.jpg', crop2: 'sky-material-nylon-seam.jpg' },
  { id: 'MATERIAL-prussian-blue-v2', name: '普鲁士蓝', file: '普鲁士蓝_正面静物白底_4K.png', full: 'prussian-open-detail.jpg', crop1: 'prussian-bright-blue-front-fabric.jpg', crop2: 'prussian-bright-blue-side-fabric.jpg' },
  { id: 'MATERIAL-purple-sauce-red-v2', name: '紫酱红', file: '紫酱红_正面静物白底_4K.png', full: 'red-front.jpg', crop1: 'red-material-front-smooth.jpg', crop2: 'red-material-side-smooth.jpg' },
  { id: 'MATERIAL-black-v2', name: '黑色', file: '黑色_正面静物白底_4K.png', full: 'black-open-detail.jpg', crop1: 'black-material-front-smooth.jpg', crop2: 'black-material-side-smooth.jpg' },
]) {
  const current = path.join(root, material.file);
  const targetReuse = await reuseImage(current, `${material.id}-target`);
  const prompt = materialPrompt(material.name);
  await runTask(manifest, {
    id: material.id, phase: 'material-repair', model: gpt, volume: 'reference', operation: 'repair', prompt,
    repairInstruction: `只修复${material.name}外层面料质感：对照原图恢复平整细腻的高密轻量尼龙、宽柔干净的低缎面反光和缝线处少量自然微褶；删除云雾斑、粉蜡感、斑驳涂抹、揉皱纸感和过密皱纹。结构、绗线、颜色、帽领、口袋、拉链、标识、构图和背景全部不变。`,
    productName: `${sku} ${material.name} 原图面料质感修复`, outputStem: path.join(root, path.parse(material.file).name),
    references: async () => [
      [targetReuse, 'target', 'front'], [ref(material.full), 'product', 'front'], [ref(material.crop1), 'material', 'detail'], [ref(material.crop2), 'material', 'detail'],
    ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
  });
}

{
  const current = path.join(root, '黑色_正面静物白底_4K.png');
  const targetReuse = await reuseImage(current, 'MATERIAL-black-v3-uniform-target');
  const prompt = `${materialPrompt('黑色')} 黑色原图的外层尼龙视觉必须非常均匀、干净且连续：每个羽绒格内部只允许一个由真实棚拍照明形成的宽柔、低对比明暗渐变，不允许任何烟雾状灰斑、云朵斑、局部漂灰、水洗斑、脏污斑、迷彩斑或人为做旧效果。暗部保持中性深黑，细节只能来自真实缝线凹槽、羽绒体积和宽柔反光，不能依赖斑驳纹理。`;
  await runTask(manifest, {
    id: 'MATERIAL-black-v3-uniform', phase: 'material-repair', model: gpt, volume: 'reference', operation: 'repair', prompt,
    repairInstruction: '只把黑色外层尼龙修复为原图那样均匀、平整、细腻的深黑高密轻量尼龙；彻底删除烟雾状灰斑、云朵斑、水洗斑和斑驳做旧感。结构、绗线、颜色、帽领、口袋、拉链、标识、构图和背景全部不变。',
    productName: `${sku} 黑色面料均匀度二次修复`, outputStem: path.join(root, '黑色_正面静物白底_4K'),
    references: async () => [
      [targetReuse, 'target', 'front'], [ref('black-open-detail.jpg'), 'product', 'front'], [ref('black-material-front-smooth.jpg'), 'material', 'detail'], [ref('black-material-side-smooth.jpg'), 'material', 'detail'],
    ].map(([file, role, referenceView]) => ({ file, role, referenceView })),
  });
}
manifest.finishedAt = new Date().toISOString();
await saveManifest(manifest);
console.log(`DONE ${root}`);
