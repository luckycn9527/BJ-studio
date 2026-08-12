import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419238FWXT';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const structureLock = `第 1 张当前静物图是唯一结构与构图母版。严格锁定它的正面视角、画面位置、主体大小、外轮廓、帽体与高领、肩宽、袖型、衣长、中央拉链、两侧近竖向拉链口袋、所有横向绗线的数量和位置、每格羽绒体积、黑色针织内袖口、画面右侧山峰及 “Since 1999” 胸标、下摆、纯白背景和零阴影。禁止改变、增删、移动或重画任何结构、口袋、拉链、绗线、Logo、文字和辅料。`;
const materialTarget = `真实面料必须按实拍恢复为平整、柔软、细腻的高密轻量防风尼龙：低光泽到极轻微缎面光泽，大面颜色均匀、干净平顺，只有宽、柔、低对比的漫射亮部。删除当前成图的大面积纵向云雾明暗、斑驳水波、涂抹感、粉蜡感、油膜感、塑料壳感、粗颗粒、皱纸感、密集碎褶和过度锐化；不得磨成无细节的 CGI 平面，仍保留轻薄柔软的真实相机质感。`;
const stitchTarget = `缝线和压线必须按实拍恢复：线迹细、连续、整齐、低对比，绗线凹槽窄而自然，布面在压线附近仅有少量短、浅、不规则的真实收紧微褶。删除当前成图沿横向绗线重复出现的规则锯齿褶、鱼骨状皱缩、密集针脚阴影、深沟槽和机械重复波纹。不得移动、拉直、增删或合并任何现有绗线；不得改变羽绒格宽度和蓬松体积。袖窿、帽口、口袋边缘、拉链两侧和袖口只保留符合缝制受力的克制微褶。`;
const cleanOutput = '只输出一张完整正面静物白底商品图，无人物、无人台、无衣架、无道具、无额外文字、无水印、无拼图、无裁切。';

const basePrompt = `对第 1 张当前浅海蓝正面静物图执行严格、克制的“面料质感 + 缝线细节”精修，只允许修改面料表面反光、微褶、压线凹槽和针迹呈现，不是重新生成商品。第 2 张完整浅海蓝实拍、第 3、4 张同品号局部裁片对颜色、面料、压线和缝线拥有最高权重；第 5 张复核侧前身、袖子、口袋与真实轻尼龙在中性棚拍光下的综合色彩。

当前问题是大面带轻微纵向云雾/涂抹明暗，部分区域像粉蜡或磨砂塑料；横向压线附近微褶过密、过规则，出现锯齿状和机械重复收缩纹，与实拍不符，必须纠正。

浅海蓝颜色继续保持原图非常浅、低饱和、带轻微青绿底调的冰浅海蓝；不得漂白、偏灰、偏紫、偏绿或提高饱和度。同色中央拉链、口袋拉链、缝线与衣身综合色保持一致，黑色针织内袖口和黑色胸标保持原样。

${materialTarget}

${stitchTarget}

${structureLock}

编辑范围最小化：背景、光影方向、构图、轮廓、蓬松度、颜色、拉链、口袋、帽领和胸标全部不变。输出前先对照第 2–5 张检查面料和缝线，再对照第 1 张确认结构像素未发生漂移。${cleanOutput}`;

function colorPrompt(name, colorDescription, logoRule) {
  return `严格换色与材质保持任务：把第 1 张已经完成材质和缝线优化的浅海蓝静物母版，换成第 2–4 张同品号实拍所示的${name}。第 1 张对结构、构图、羽绒体积、材质平整度、真实低光泽、压线凹槽、缝线细节和微褶拥有最高权重；必须完整继承其优化后的平整高密轻尼龙和细、连续、低对比的真实线迹，绝不能重新出现云雾斑、粉蜡涂抹感、规则锯齿褶、鱼骨状皱缩或密集机械波纹。第 2 张完整实拍和第 3、4 张裁片只提供${name}综合色相、明度、饱和度以及同色拉链、同色缝线的真实颜色，不继承人物、姿势、背景或形变。

颜色标准：${colorDescription} 换色覆盖外层面料、帽体、同色缝线、中央拉链带/链齿/拉头及两侧口袋拉链带/链齿/拉头；黑色针织内袖口保持黑色。${logoRule}

${structureLock}

${materialTarget}

${stitchTarget}

只改颜色，不改变第 1 张任何结构、构图、材质、缝线位置、蓬松度、光影方向和纯白背景。${cleanOutput}`;
}

function mimeType(file) {
  const ext = path.extname(file).toLowerCase();
  return ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';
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

async function saveTask(file, task) {
  await fs.writeFile(file, JSON.stringify(task, null, 2), 'utf8');
}

async function runTask(config) {
  const promptFile = path.join(promptsDir, `${config.id}.txt`);
  const taskFile = path.join(tasksDir, `${config.id}.json`);
  await fs.writeFile(promptFile, `${config.prompt}\n`, 'utf8');
  let task;
  try {
    task = JSON.parse(await fs.readFile(taskFile, 'utf8'));
    if (task.state === 'success' && task.output?.file) {
      try { await fs.access(task.output.file); console.log(`SKIP ${config.id} success`); return task; } catch {}
    }
  } catch {}
  if (!task || ['fail', 'failed', 'error'].includes(task.state)) {
    const images = [];
    for (const [file, role, referenceView] of config.references) {
      images.push({ dataUrl: `data:${mimeType(file)};base64,${(await fs.readFile(file)).toString('base64')}`, fileName: path.basename(file), role, referenceView });
    }
    console.log(`SUBMIT ${config.id}`);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white', operation: 'repair', repairInstruction: config.repairInstruction, view: 'front',
      productName: config.productName, sku: `${sku}-${config.id}`,
      model: 'gpt-image-2-image-to-image', resolution: '4K', aspectRatio: '3:4', outputFormat: 'png',
      garmentStructure: 'reference', garmentVolume: 'reference', whiteSubjectScale: '74', prompt: config.prompt, images,
    });
    task = { id: config.id, taskId: created.taskId, state: 'submitted', promptFile, references: config.references.map(([file, role, referenceView]) => ({ file, role, referenceView })), submittedAt: new Date().toISOString() };
    await saveTask(taskFile, task);
  } else {
    console.log(`RESUME ${config.id} ${task.taskId}`);
  }
  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
    Object.assign(task, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
    console.log(`POLL ${config.id} ${task.state}`);
    if (task.state === 'success') {
      task.output = await downloadRanged(status.resultUrls[0], config.outputStem);
      task.finishedAt = new Date().toISOString();
      await saveTask(taskFile, task);
      return task;
    }
    if (['fail', 'failed', 'error'].includes(task.state)) {
      task.finishedAt = new Date().toISOString();
      await saveTask(taskFile, task);
      throw new Error(`${config.id} failed: ${task.failCode} ${task.failMsg}`.trim());
    }
    await saveTask(taskFile, task);
  }
  throw new Error(`${config.id} poll timeout`);
}

await Promise.all([promptsDir, tasksDir].map(dir => fs.mkdir(dir, { recursive: true })));
const ref = name => path.join(refsDir, name);
const blueRepair = await runTask({
  id: 'REPAIR-light-sea-blue-material-stitch-v1',
  prompt: basePrompt,
  repairInstruction: '只修复浅海蓝面料质感与缝线细节：删除大面云雾斑和涂抹感，恢复原图平整、细腻、低光泽的高密轻尼龙；删除沿绗线的规则锯齿皱缩，恢复细、连续、低对比的真实针迹和少量短浅微褶。结构、颜色、拉链、口袋、帽领、胸标、蓬松度、构图和白底全部不变。',
  productName: `${sku} 浅海蓝材质与缝线精修`,
  outputStem: path.join(root, '浅海蓝_正面静物白底_H1_4K_材质缝线优化'),
  references: [
    [path.join(root, '浅海蓝_正面静物白底_H1_4K.png'), 'target', 'front'],
    [ref('blue-front-primary.jpg'), 'product', 'front'],
    [ref('blue-material-front-baffle.jpg'), 'material', 'detail'],
    [ref('blue-material-logo-seam.jpg'), 'material', 'detail'],
    [ref('blue-left-front.jpg'), 'detail', 'left'],
  ],
});

if (process.env.REPAIR_BASE_ONLY === '1') {
  console.log(`BASE_DONE ${blueRepair.output.file}`);
  process.exit(0);
}

for (const color of [
  {
    id: 'REPAIR-cherry-blossom-pink-material-stitch-v1',
    name: '樱花粉',
    description: '很浅、低饱和、柔和干净的冷调樱花粉，带极轻微淡紫粉底调；不得偏白、偏灰、偏橙、偏肉色、偏桃色或变成高饱和糖果粉。',
    logo: '胸标保持黑色山峰图形及清楚准确的 “Since 1999”，位置和尺寸不变。',
    front: 'pink-front.jpg', material: 'pink-color-material.jpg', detail: 'pink-front-color.jpg',
  },
  {
    id: 'REPAIR-black-material-stitch-v1',
    name: '黑色',
    description: '深而中性的柔和黑色，低光泽，暗部仍清楚保留绗线、拉链、缝线和轻尼龙层次；不得偏藏蓝、偏紫、漂成炭灰或压成无细节死黑。',
    logo: '胸标按黑色实拍保持浅灰色山峰图形及清楚准确的 “Since 1999”，位置和尺寸不变。',
    front: 'black-front.jpg', material: 'black-color-material.jpg', detail: 'black-front-color.jpg',
  },
]) {
  await runTask({
    id: color.id,
    prompt: colorPrompt(color.name, color.description, color.logo),
    repairInstruction: `以材质缝线优化后的浅海蓝为唯一母版换成实拍${color.name}；完整继承平整低光泽轻尼龙、细连续低对比线迹和少量自然微褶。结构、绗线位置、口袋、拉链形状、帽领、胸标、蓬松度、构图和白底不变。`,
    productName: `${sku} ${color.name}材质与缝线精修`,
    outputStem: path.join(root, `${color.name}_正面静物白底_4K_材质缝线优化`),
    references: [
      [blueRepair.output.file, 'target', 'front'],
      [ref(color.front), 'product', 'front'],
      [ref(color.material), 'material', 'detail'],
      [ref(color.detail), 'detail', 'front'],
    ],
  });
}

console.log(`DONE ${root}`);
