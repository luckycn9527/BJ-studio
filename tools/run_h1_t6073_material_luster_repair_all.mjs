import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602420038FT';
const taskSuffix = process.env.TASK_SUFFIX || 't6073-20260807-material-luster-r1';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const finalFiles = {
  crystal: path.join(root, '晶蓝色_正面静物白底_H1_4K.png'),
  pink: path.join(root, '巴黎粉_正面静物白底_4K.png'),
  beige: path.join(root, '柔米色_正面静物白底_4K.png'),
  black: path.join(root, '黑色_正面静物白底_4K.png'),
};

const structureLock = `第 1 张当前晶蓝色正面静物白底图是唯一结构与构图母版，也是唯一编辑目标。严格锁定它的正面视角、画面位置、主体大小、外轮廓、短款衣长、肩宽、袖型、高立领、可拆卸充绒帽体、左右帽片与金属按扣、从领口到下摆的宽同色挡风门襟、门襟内隐藏的中央拉链、两只斜向无拉链嵌线口袋、所有横向绗线的数量和位置、每格羽绒体积、直筒袖口、下摆、光影、纯白背景和留白。商品原图无 Logo、无胸标、无文字，必须保持没有任何 Logo 或新增标记。禁止改变、增删、移动、镜像或重画任何结构、绗线、缝线位置、口袋、拉链、帽领、按扣和辅料。`;

const materialTarget = `把面料严格恢复为实拍所示的平整、均匀、干净、柔软细腻的高密轻量尼龙：低光泽到极轻缎面光泽，大面综合色均匀平顺，只有宽、柔、低对比且符合棚拍光向的漫射亮部。彻底清除全身纵向或块状云雾斑、粉蜡灰蒙、涂抹、斑驳水波、人工颗粒、磨砂塑料、塑料膜高光、油膜感、皱纸感和过度锐化；不得磨成无细节 CGI 平面，仍保留轻薄柔软、真实相机拍摄的细腻尼龙质感。`;

const stitchTarget = `缝线、绗线和压线必须按实拍恢复：线迹细、连续、整齐、低对比，压线凹槽窄而自然，布面只在真实受力点保留少量短、浅、不规则的微褶。清除沿绗线重复出现的机械缝线皱缩、规则锯齿褶、鱼骨状皱缩、密集针脚阴影、深沟槽和机械重复波纹；不得移动、拉直、增删或合并任何现有绗线，不得改变羽绒格宽度、蓬松体积和衣身轮廓。`;

const cleanOutput = '只输出一张完整正面静物白底商品图，无人物、无人台、无衣架、无支架、无道具、无额外文字、无水印、无拼图、无裁切。';

const basePrompt = `对第 1 张当前“晶蓝色_正面静物白底_H1_4K”执行严格、克制的“面料质感 + 材质光泽 + 缝线细节”精修。它是唯一结构构图母版和唯一编辑目标；不是重新设计或重新生成商品。第 2 张同品号晶蓝完整正面实拍负责校准综合色、真实面料、门襟、口袋和帽领；第 3、4 张同品号面料/缝线局部对尼龙表面、压线、针迹与光泽拥有最高材质权重；第 5、6 张只复核同品号侧前身、后身、帽体和羽绒厚度。参考实拍绝不能替换第 1 张构图、轮廓、结构或部件位置。

当前必须纠正的问题是衣身大面不均匀的云雾明暗、粉蜡或灰蒙涂抹、斑驳水波、人工颗粒、塑料膜反光，以及横向绗线附近的机械皱缩。只允许修改面料表面反光、综合色均匀度、微褶、压线凹槽和针迹呈现。

晶蓝色必须继续保持第 1 张与同品号实拍的清浅、低饱和冷调冰蓝综合色，不得漂白、偏灰、偏绿、偏紫或提高饱和度。同色门襟、拉链布带、缝线和帽片保持一致；金属按扣保持银灰金属本色。

${materialTarget}

${stitchTarget}

${structureLock}

编辑范围最小化：结构、颜色、绗线和缝线位置、口袋、中央隐藏拉链、帽领、金属按扣、羽绒体积、构图和白底全部不变。${cleanOutput}`;

function colorPrompt(name, colorDescription) {
  return `严格换色与材质继承任务：把第 1 张已经完成面料质感、材质光泽和缝线优化的晶蓝色静物母版换成第 2、3 张同品号实拍所示的${name}。第 1 张是唯一结构、构图、材质和缝线母版；必须完整继承其优化后的平整均匀高密轻量尼龙、低光泽到极轻缎面光泽、细连续低对比线迹及克制自然微褶。绝不能重新出现云雾斑、粉蜡灰蒙、涂抹、水波、人工颗粒、塑料膜高光、规则锯齿褶、鱼骨皱缩或机械波纹。

第 2 张完整实拍和第 3 张裁片只提供${name}在中性白光下的综合色相、明度、饱和度，以及同色门襟、拉链布带、缝线和帽片的真实颜色；不继承人物、姿势、背景、遮挡、褶皱、结构形变或不同尺码状态。颜色标准：${colorDescription}

换色只覆盖外层面料及本来同色的门襟、拉链布带、缝线和帽片。金属按扣保持银灰金属本色。商品继续保持无 Logo、无胸标、无文字。

${structureLock}

${materialTarget}

${stitchTarget}

只改综合色及同色辅料颜色，不改变第 1 张任何结构、构图、材质、光泽、缝线位置、羽绒体积、光影方向、纯白背景和留白。${cleanOutput}`;
}

function mimeType(file) {
  const extension = path.extname(file).toLowerCase();
  return extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg';
}

async function apiJson(method, url, body) {
  let lastError;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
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
      console.warn(`API_RETRY ${method} ${url} attempt=${attempt} ${error.message}`);
      if (attempt < 6) await sleep(1800 * attempt);
    }
  }
  throw lastError;
}

async function fetchChunk(url, start, end) {
  let lastError;
  for (let attempt = 1; attempt <= 6; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        headers: {
          Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8',
          Range: `bytes=${start}-${end}`,
          'User-Agent': 'BJ-Studio/1.0 image-download',
        },
        signal: AbortSignal.timeout(120_000),
      });
      if (!response.ok && response.status !== 206) throw new Error(`HTTP ${response.status}`);
      return {
        buffer: Buffer.from(await response.arrayBuffer()),
        contentRange: response.headers.get('content-range') || '',
      };
    } catch (error) {
      lastError = error;
      console.warn(`DOWNLOAD_RETRY attempt=${attempt} bytes=${start}-${end} ${error.message}`);
      if (attempt < 6) await sleep(1500 * attempt);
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
  if (metadata.format !== 'png') throw new Error(`Expected PNG output, received ${metadata.format}`);
  const outputPath = `${outputStem}.png`;
  await fs.writeFile(outputPath, file);
  return {
    file: outputPath,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: file.length,
    sha256: createHash('sha256').update(file).digest('hex'),
  };
}

async function sha256File(file) {
  return createHash('sha256').update(await fs.readFile(file)).digest('hex');
}

async function describeFile(file) {
  const buffer = await fs.readFile(file);
  const metadata = readImageDimensions(buffer);
  return {
    file,
    width: metadata?.width || 0,
    height: metadata?.height || 0,
    format: metadata?.format || 'unknown',
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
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
      try {
        await fs.access(task.output.file);
        console.log(`SKIP ${config.id} success`);
        return task;
      } catch {}
    }
  } catch {}

  if (!task || !task.taskId || ['fail', 'failed', 'error'].includes(task.state)) {
    const images = [];
    for (const [file, role, referenceView] of config.references) {
      images.push({
        dataUrl: `data:${mimeType(file)};base64,${(await fs.readFile(file)).toString('base64')}`,
        fileName: path.basename(file),
        role,
        referenceView,
      });
    }
    console.log(`SUBMIT ${config.id}`);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white',
      operation: 'repair',
      repairInstruction: config.repairInstruction,
      view: 'front',
      productName: config.productName,
      sku: `${sku}-${config.id}`,
      model: 'gpt-image-2-image-to-image',
      resolution: '4K',
      aspectRatio: '3:4',
      outputFormat: 'png',
      garmentStructure: 'reference',
      garmentVolume: 'reference',
      whiteSubjectScale: '74',
      prompt: config.prompt,
      images,
    });
    task = {
      id: config.id,
      taskId: created.taskId,
      state: 'submitted',
      requestedResolution: '4K',
      requestedFormat: 'png',
      promptFile,
      references: config.references.map(([file, role, referenceView]) => ({ file, role, referenceView })),
      submittedAt: new Date().toISOString(),
    };
    await saveTask(taskFile, task);
  } else {
    console.log(`RESUME ${config.id} ${task.taskId}`);
  }

  const deadline = Date.now() + 55 * 60 * 1000;
  while (Date.now() < deadline) {
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
    Object.assign(task, {
      state: status.state || 'waiting',
      progress: Number(status.progress || 0),
      creditsConsumed: status.creditsConsumed ?? null,
      failCode: status.failCode || '',
      failMsg: status.failMsg || '',
      resultImagesFromServer: status.resultImages || [],
    });
    console.log(`POLL ${config.id} ${task.state} ${task.progress}`);
    if (task.state === 'success') {
      const resultUrl = status.resultUrls?.[0];
      if (!resultUrl) throw new Error(`${config.id} succeeded without a downloadable result URL`);
      task.output = await downloadRanged(resultUrl, config.outputStem);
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
    await sleep(12_000);
  }
  throw new Error(`${config.id} poll timeout`);
}

async function publishAndVerify(results, before) {
  const mappings = [
    [results.crystal.output.file, finalFiles.crystal],
    [results.pink.output.file, finalFiles.pink],
    [results.beige.output.file, finalFiles.beige],
    [results.black.output.file, finalFiles.black],
  ];
  for (const [source, destination] of mappings) await fs.copyFile(source, destination);

  const after = {};
  for (const [key, file] of Object.entries(finalFiles)) {
    const info = await describeFile(file);
    const ratio = info.width / info.height;
    const is4KPortrait = info.width >= 2400 && info.height >= 3200 && Math.abs(ratio - 0.75) < 0.02;
    if (info.format !== 'png' || !is4KPortrait) {
      throw new Error(`Final verification failed for ${path.basename(file)}: ${info.width}x${info.height} ${info.format}`);
    }
    if (before[key]?.sha256 === info.sha256) throw new Error(`Final hash did not update for ${path.basename(file)}`);
    after[key] = { ...info, requestedResolution: '4K', verified4KPortrait: true, hashUpdated: true };
  }

  const verification = {
    sku,
    workflow: 'H1 material texture and luster repair -> inherited-material color repairs',
    taskSuffix,
    verifiedAt: new Date().toISOString(),
    before,
    after,
    taskStates: Object.fromEntries(Object.entries(results).map(([key, task]) => [key, { id: task.id, taskId: task.taskId, state: task.state }])),
  };
  const verificationFile = path.join(tasksDir, `VERIFY-${taskSuffix}.json`);
  await fs.writeFile(verificationFile, JSON.stringify(verification, null, 2), 'utf8');
  return { verificationFile, verification };
}

await Promise.all([promptsDir, tasksDir].map(dir => fs.mkdir(dir, { recursive: true })));
const ref = name => path.join(refsDir, name);
const before = {};
for (const [key, file] of Object.entries(finalFiles)) before[key] = await describeFile(file);

const crystal = await runTask({
  id: `REPAIR-crystal-material-luster-${taskSuffix}`,
  prompt: basePrompt,
  repairInstruction: '仅修复晶蓝母版的面料质感、材质光泽和缝线呈现：恢复平整均匀干净、低光泽到极轻缎面光泽的高密轻量尼龙；清除全身云雾斑、粉蜡灰蒙、涂抹、水波、人工颗粒、塑料膜光和机械缝线皱缩。结构、颜色、缝线位置、口袋、中央隐藏拉链、帽领、金属按扣、Logo 缺省状态、羽绒体积、构图和白底全部不变。',
  productName: `${sku} 晶蓝色面料质感与材质光泽精修`,
  outputStem: path.join(root, `晶蓝色_正面静物白底_H1_4K_材质光泽优化_${taskSuffix}`),
  references: [
    [finalFiles.crystal, 'target', 'front'],
    [ref('crystal-front-primary.jpg'), 'product', 'front'],
    [ref('crystal-material-front-baffle.jpg'), 'material', 'detail'],
    [ref('crystal-material-nylon-seam.jpg'), 'material', 'detail'],
    [ref('crystal-left-front.jpg'), 'detail', 'left'],
    [ref('crystal-back.jpg'), 'product', 'back'],
  ],
});

const colors = [
  {
    key: 'pink',
    id: `REPAIR-paris-pink-material-luster-${taskSuffix}`,
    name: '巴黎粉',
    description: '柔和、低饱和、干净的浅巴黎粉，综合色严格以同品号完整实拍和裁片为准；不得漂白、偏灰、偏橙、偏肉、偏紫或变成高饱和糖果粉。',
    front: 'pink-front.jpg',
    detail: 'pink-color-detail.jpg',
  },
  {
    key: 'beige',
    id: `REPAIR-soft-beige-material-luster-${taskSuffix}`,
    name: '柔米色',
    description: '柔和、低饱和、干净的浅暖中性柔米色，综合色严格以同品号完整实拍和裁片为准；不得偏纯白、冷灰、粉、黄、橙或变成高饱和奶油黄。',
    front: 'beige-front.jpg',
    detail: 'beige-color-detail.jpg',
  },
  {
    key: 'black',
    id: `REPAIR-black-material-luster-${taskSuffix}`,
    name: '黑色',
    description: '深而中性的柔和黑色，低光泽到极轻缎面光泽，暗部仍清楚保留绗线、缝线和轻尼龙层次；不得偏蓝、偏紫、漂成炭灰或压成无细节死黑。',
    front: 'black-front.jpg',
    detail: 'black-color-detail.jpg',
  },
];

const colorTasks = await Promise.all(colors.map(color => runTask({
  id: color.id,
  prompt: colorPrompt(color.name, color.description),
  repairInstruction: `以面料质感和材质光泽优化后的晶蓝色为唯一母版，仅换成实拍${color.name}及其同色辅料；完整继承平整均匀、低光泽到极轻缎面光泽的高密轻量尼龙和细连续低对比线迹，不得重新出现云斑、粉蜡、灰蒙、涂抹、塑料膜光或机械缝线皱缩。结构、缝线位置、绗线、口袋、中央隐藏拉链、帽领、金属按扣、无 Logo 状态、羽绒体积、构图和白底不变。`,
  productName: `${sku} ${color.name}材质继承严格换色`,
  outputStem: path.join(root, `${color.name}_正面静物白底_4K_材质光泽优化_${taskSuffix}`),
  references: [
    [crystal.output.file, 'target', 'front'],
    [ref(color.front), 'product', 'front'],
    [ref(color.detail), 'material', 'detail'],
  ],
})));

const results = { crystal };
for (let index = 0; index < colors.length; index += 1) results[colors[index].key] = colorTasks[index];
const { verificationFile, verification } = await publishAndVerify(results, before);
console.log(`DONE ${root}`);
console.log(`VERIFY ${verificationFile}`);
for (const item of Object.values(verification.after)) {
  console.log(`FINAL ${path.basename(item.file)} ${item.width}x${item.height} ${item.format} ${item.sha256}`);
}
