import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602420040FT';
const runTag = 'material-luster-v3-20260807T1430';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const prepareScript = 'D:\\workspace\\BJ-studio\\tools\\prepare_h1_t6074_refs.py';
const python = 'D:\\anaconda3\\python.exe';
const chunkSize = 512 * 1024;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const structureLock = `第 1 张当前优化图是唯一结构与构图母版。严格锁定正面视角、主体大小和位置、外轮廓、帽体与高领、肩宽、衣长、袖型、中央拉链、两侧竖向拉链口袋、全部横向绗线的数量和位置、每格羽绒体积、同色弹力袖口、左袖圆形 SNOW KIDS / SINCE 1999 徽章、下摆、纯白背景和零阴影。禁止改变、增删、移动、镜像或重画任何结构、缝线位置、口袋、拉链形状、帽领、Logo、文字、羽绒体积和构图。`;
const materialTarget = `真实面料必须按实拍恢复为平整、均匀、细腻、柔软的高密轻量防风尼龙：低光泽到极轻微缎面光泽，大面颜色干净平顺，只出现宽、柔、低对比的漫射亮部。显著降低当前过强的窄硬缎面亮带和碎褶；彻底清除纵向或块状云雾斑、粉蜡感、涂抹感、水波纹、人工颗粒、塑料膜反光、油膜湿亮、皮革感、金属感、机械重复纹和过度锐化。不得磨成无细节的 CGI 平面，仍保留轻薄柔软、细腻真实的相机质感。`;
const stitchTarget = `缝线和压线按实拍恢复为细、连续、整齐、低对比；绗线凹槽窄而自然，压线附近只保留极少量短、浅、不规则且符合受力的真实微褶。清除机械缝线皱缩、规则锯齿褶、鱼骨状收缩、密集针脚阴影、深沟槽和重复波纹；不得移动、拉直、增删或合并任何现有绗线，不得改变羽绒格宽度与蓬松体积。`;
const cleanOutput = `只输出一件完整正面静物白底商品图，无人物、无人台、无衣架、无道具、无额外文字、无水印、无拼图、无裁切。`;

const purplePrompt = `Use case: precise-object-edit
Asset type: ${sku} 电商规范正面静物终稿
Input images: 第 1 张“深梅紫_正面静物白底_H1_4K_颜色面料优化_v2.png”是唯一编辑目标、唯一结构与构图母版；第 2、3 张同品号深梅紫完整实拍提供真实综合色与商品复核；第 4、5 张面料和缝线局部提供材质、光泽、压线与线迹最高事实；第 6 张复核帽领、肩袖、口袋、拉链、徽章周围的真实颜色和受力微褶。
Primary request: 对第 1 张执行一次严格、克制的“深梅紫综合色 + 面料质感 + 材质光泽 + 缝线呈现”修复。这是最小范围精修，不是重新生成、重新设计或重新打光商品。

颜色：深梅紫综合色相、明度和饱和度必须与第 2–6 张实拍在中性白光下的同品号深梅紫一致，保持清透、偏冷蓝调的真实中浅紫；不得偏暗红紫、酒红、洋红、黑紫、灰紫或荧光紫。高光仍为准确冷紫而不泛白，阴影仍能看见紫色而不压成黑紫。外层面料、帽体、同色袖口、同色缝线、中央拉链带/链齿/拉头及两侧口袋拉链带/链齿/拉头同步校准；徽章图案、颜色、比例、位置、边框和文字完全不变。

Materials/textures: ${materialTarget}

缝线：${stitchTarget}

Constraints: ${structureLock} 背景、留白、主体比例、轮廓、蓬松度和光影方向保持第 1 张不变。输出前先按第 2–6 张校准颜色、面料与缝线，再按第 1 张逐项确认结构没有漂移。
Avoid: 云雾斑、粉蜡、涂抹、水波、人工颗粒、塑料膜光、油亮缎料、密集碎褶、机械缝线皱缩、结构漂移、Logo 重绘。${cleanOutput}`;

function colorPrompt(name, colorStandard) {
  return `Use case: precise-object-edit
Asset type: ${sku} 电商规范正面静物换色终稿
Input images: 第 1 张是刚完成的深梅紫材质与光泽修复图，是唯一结构、构图、材质、缝线和光影母版；第 2 张同品号${name}完整实拍和第 3 张同品号${name}裁片/局部只提供综合色相、明度、饱和度和同色辅料颜色。
Primary request: 严格只把第 1 张的深梅紫综合色及同色辅料换成实拍${name}，不得重新生成商品。完整继承第 1 张已经修复好的平整、均匀、细腻、低光泽到极轻缎面光泽的高密轻量尼龙，以及细、连续、低对比的线迹和极少量短浅自然微褶。

颜色标准：${colorStandard} 颜色最终以第 2、3 张中性白光实拍为最高依据。换色范围仅限外层面料、帽体、同色弹力袖口、同色缝线、中央拉链带/链齿/拉头及两侧口袋拉链带/链齿/拉头。左袖圆形 SNOW KIDS / SINCE 1999 徽章的图案、颜色、边框、文字、比例和位置保持第 1 张不变。

Constraints: ${structureLock} ${materialTarget} ${stitchTarget} 只改综合色及同色辅料颜色，不改变材质、纹理密度、反光形态、光影方向、结构、绗线位置、口袋、拉链形状、帽领、Logo、羽绒体积、构图、主体大小、白底和留白。
Avoid: 重新出现云雾斑、粉蜡、涂抹、水波纹、人工颗粒、塑料膜光、油亮缎面亮带、碎褶、机械缝线皱缩；不得从实拍继承人物、姿势、背景、遮挡、结构形变或不同尺码状态。${cleanOutput}`;
}

function mimeType(file) {
  const extension = path.extname(file).toLowerCase();
  return extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg';
}

async function sha256File(file) {
  return createHash('sha256').update(await fs.readFile(file)).digest('hex');
}

async function inspectFile(file) {
  const buffer = await fs.readFile(file);
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error(`${file} is not a supported image`);
  return {
    file,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
}

function isNativeFourKImage(output) {
  return output.format === 'png' && output.width >= 2400 && output.height >= 3200;
}

async function apiJson(method, url, body) {
  let lastError;
  for (let attempt = 1; attempt <= 7; attempt += 1) {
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
      console.warn(`API_RETRY ${method} ${url} attempt=${attempt} error=${error.message}`);
      if (attempt < 7) await sleep(Math.min(15_000, 1800 * attempt));
    }
  }
  throw lastError;
}

async function fetchChunk(url, start, end) {
  let lastError;
  for (let attempt = 1; attempt <= 7; attempt += 1) {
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
      console.warn(`DOWNLOAD_RETRY bytes=${start}-${end} attempt=${attempt} error=${error.message}`);
      if (attempt < 7) await sleep(Math.min(12_000, 1500 * attempt));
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
    if (!next.buffer.length) throw new Error(`Empty image chunk at offset ${offset}`);
    chunks.push(next.buffer);
    offset += next.buffer.length;
  }
  const fileBuffer = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(fileBuffer);
  if (!metadata?.width || !metadata?.height) throw new Error('Downloaded output is not a supported image');
  if (metadata.format !== 'png') throw new Error(`Expected PNG output, received ${metadata.format}`);
  const outputPath = `${outputStem}.png`;
  await fs.writeFile(outputPath, fileBuffer);
  return {
    file: outputPath,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: fileBuffer.length,
    sha256: createHash('sha256').update(fileBuffer).digest('hex'),
  };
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

async function ensureOptimizedInput(source, output) {
  try {
    const [sourceInfo, outputInfo] = await Promise.all([fs.stat(source), fs.stat(output)]);
    if (outputInfo.mtimeMs >= sourceInfo.mtimeMs && outputInfo.size < 8 * 1024 * 1024) return output;
  } catch {}
  const result = spawnSync(python, [prepareScript, '--optimize-input', source, '--optimize-output', output, '--max-edge', '3000', '--quality', '94'], { stdio: 'inherit' });
  if (result.status !== 0) throw new Error(`v2 input optimization failed with exit code ${result.status}`);
  const outputInfo = await fs.stat(output);
  if (outputInfo.size >= 8 * 1024 * 1024) throw new Error(`Optimized v2 input still exceeds 8MB: ${outputInfo.size}`);
  return output;
}

async function saveTask(taskFile, task) {
  await fs.writeFile(taskFile, JSON.stringify(task, null, 2), 'utf8');
}

async function runTask(config) {
  const promptFile = path.join(promptsDir, `${config.id}.txt`);
  const taskFile = path.join(tasksDir, `${config.id}.json`);
  await fs.writeFile(promptFile, `${config.prompt}\n`, 'utf8');

  let task;
  try {
    task = JSON.parse(await fs.readFile(taskFile, 'utf8'));
  } catch {}

  if (task?.state === 'success' && task.output?.file) {
    try {
      const output = await inspectFile(task.output.file);
      if (isNativeFourKImage(output)) {
        task.output = output;
        await saveTask(taskFile, task);
        console.log(`SKIP ${config.id} success`);
        return task;
      }
    } catch {}
  }

  const terminalFailure = task && ['fail', 'failed', 'error'].includes(task.state);
  if (!task || terminalFailure) {
    const submitAttempt = Number(task?.submitAttempt || 0) + 1;
    console.log(`SUBMIT ${config.id} attempt=${submitAttempt}`);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white',
      operation: 'repair',
      repairInstruction: config.repairInstruction,
      view: 'front',
      productName: config.productName,
      sku: `${sku}-${runTag}-${config.id}-a${submitAttempt}`,
      model: 'gpt-image-2-image-to-image',
      resolution: '4K',
      aspectRatio: '3:4',
      outputFormat: 'png',
      garmentStructure: 'hooded',
      garmentVolume: 'reference',
      whiteSubjectScale: '74',
      prompt: config.prompt,
      images: await imagePayload(config.references),
    });
    const priorAttempts = Array.isArray(task?.priorAttempts) ? task.priorAttempts : [];
    if (task?.taskId) {
      priorAttempts.push({
        taskId: task.taskId,
        state: task.state,
        failCode: task.failCode || '',
        failMsg: task.failMsg || '',
        submittedAt: task.submittedAt || '',
        finishedAt: task.finishedAt || '',
      });
    }
    task = {
      id: config.id,
      runTag,
      submitAttempt,
      priorAttempts,
      taskId: created.taskId,
      submittedModel: created.model,
      submittedResolution: created.resolution,
      submittedAspectRatio: created.aspectRatio,
      submittedOutputFormat: created.outputFormat,
      state: 'submitted',
      promptFile,
      references: config.references,
      submittedAt: new Date().toISOString(),
    };
    await saveTask(taskFile, task);
  } else {
    console.log(`RESUME ${config.id} ${task.taskId} state=${task.state}`);
  }

  const deadline = Date.now() + 60 * 60 * 1000;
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
      lastPolledAt: new Date().toISOString(),
    });
    console.log(`POLL ${config.id} ${task.state} ${task.progress}`);
    await saveTask(taskFile, task);

    if (task.state === 'success') {
      let lastDownloadError;
      for (let downloadAttempt = 1; downloadAttempt <= 5; downloadAttempt += 1) {
        try {
          task.output = await downloadRanged(status.resultUrls[0], config.outputStem);
          task.finishedAt = new Date().toISOString();
          task.downloadAttempt = downloadAttempt;
          await saveTask(taskFile, task);
          return task;
        } catch (error) {
          lastDownloadError = error;
          task.downloadError = error.message;
          task.downloadAttempt = downloadAttempt;
          await saveTask(taskFile, task);
          if (downloadAttempt < 5) await sleep(4000 * downloadAttempt);
        }
      }
      throw lastDownloadError;
    }

    if (['fail', 'failed', 'error'].includes(task.state)) {
      task.finishedAt = new Date().toISOString();
      await saveTask(taskFile, task);
      throw new Error(`${config.id} failed: ${task.failCode} ${task.failMsg}`.trim());
    }
  }

  task.state = 'poll-timeout';
  task.finishedAt = new Date().toISOString();
  await saveTask(taskFile, task);
  throw new Error(`${config.id} poll timeout`);
}

await Promise.all([root, promptsDir, tasksDir].map(dir => fs.mkdir(dir, { recursive: true })));
const ref = name => path.join(refsDir, name);
const target = name => path.join(root, name);
const recordPath = path.join(tasksDir, `FINAL-${runTag}.json`);
const purpleV2 = target('深梅紫_正面静物白底_H1_4K_颜色面料优化_v2.png');
const purpleV2Upload = await ensureOptimizedInput(purpleV2, ref('generated-PURPLE-v2-material-luster-input.jpg'));

const canonical = {
  purple: target('深梅紫_正面静物白底_H1_4K.png'),
  sky: target('天青蓝_正面静物白底_4K.png'),
  black: target('黑色_正面静物白底_4K.png'),
};

let finalRecord;
try {
  finalRecord = JSON.parse(await fs.readFile(recordPath, 'utf8'));
} catch {
  finalRecord = {
    sku,
    runTag,
    state: 'running',
    startedAt: new Date().toISOString(),
    canonicalBefore: Object.fromEntries(await Promise.all(Object.entries(canonical).map(async ([key, file]) => [key, await inspectFile(file)]))),
  };
  await fs.writeFile(recordPath, JSON.stringify(finalRecord, null, 2), 'utf8');
}

const purple = await runTask({
  id: `REPAIR-deep-plum-${runTag}`,
  prompt: purplePrompt,
  repairInstruction: '以当前深梅紫颜色面料优化 v2 图为唯一结构构图母版：综合色严格校准同品号深梅紫实拍；把过强缎面亮带、碎褶、云雾斑、粉蜡、涂抹、水波、人工颗粒、塑料膜光和机械缝线皱缩修复为平整均匀细腻、低光泽到极轻缎面光泽的高密轻量尼龙。结构、缝线位置、口袋、拉链形状、帽领、Logo、羽绒体积、构图与白底不变。',
  productName: `${sku} 深梅紫面料质感与材质光泽并发修复`,
  outputStem: target('深梅紫_正面静物白底_H1_4K_材质光泽修复_v3'),
  references: [
    { file: purpleV2Upload, sourceFile: purpleV2, role: 'target', referenceView: 'front' },
    { file: ref('deep-front-primary.jpg'), role: 'product', referenceView: 'front' },
    { file: ref('deep-front-full.jpg'), role: 'product', referenceView: 'front' },
    { file: ref('deep-material-front-baffle.jpg'), role: 'material', referenceView: 'detail' },
    { file: ref('deep-material-nylon-seam.jpg'), role: 'material', referenceView: 'detail' },
    { file: ref('deep-left-detail.jpg'), role: 'detail', referenceView: 'left' },
  ],
});

const colors = [
  {
    key: 'sky',
    id: `REPAIR-sky-blue-from-${runTag}`,
    name: '天青蓝',
    standard: '清透、干净、明亮的真实天青蓝，综合色与实拍一致；不得偏紫、偏灰、偏绿、过饱和或曝光漂白。',
    front: 'sky-front.jpg',
    detail: 'sky-color-detail.jpg',
    outputStem: target('天青蓝_正面静物白底_4K_材质光泽修复_v3'),
  },
  {
    key: 'black',
    id: `REPAIR-black-from-${runTag}`,
    name: '黑色',
    standard: '深而中性的柔和黑色，保持低光泽，暗部仍清楚保留绗线、拉链、线迹与轻尼龙层次；不得偏藏蓝、偏紫、漂成炭灰或压成无细节死黑。',
    front: 'black-front.jpg',
    detail: 'black-color-detail.jpg',
    outputStem: target('黑色_正面静物白底_4K_材质光泽修复_v3'),
  },
];

const colorTasks = await Promise.all(colors.map(color => runTask({
  id: color.id,
  prompt: colorPrompt(color.name, color.standard),
  repairInstruction: `以刚修复的深梅紫为唯一结构、材质、缝线和光影母版，严格只换成同品号实拍${color.name}综合色及同色辅料；完整继承平整均匀细腻、低光泽高密轻量尼龙和细连续低对比线迹，不得重新出现云斑粉蜡、涂抹水波、塑料膜光、碎褶或机械皱缩。结构、口袋、拉链形状、帽领、Logo、羽绒体积、构图与白底不变。`,
  productName: `${sku} ${color.name}综合色与修复材质继承`,
  outputStem: color.outputStem,
  references: [
    { file: purple.output.file, role: 'target', referenceView: 'front' },
    { file: ref(color.front), role: 'product', referenceView: 'front' },
    { file: ref(color.detail), role: 'material', referenceView: 'detail' },
  ],
})));

const generated = {
  purple: purple.output,
  sky: colorTasks.find(task => task.id.includes('sky-blue')).output,
  black: colorTasks.find(task => task.id.includes('black-from')).output,
};

for (const task of [purple, ...colorTasks]) {
  if (task.submittedResolution !== '4K' || task.requestResolution !== '4K' || !isNativeFourKImage(task.output)) {
    const output = task.output;
    throw new Error(`Generated output is not 4K PNG: ${JSON.stringify(output)}`);
  }
}

Object.assign(finalRecord, {
  state: 'copying-canonical',
  tasks: { purple: purple.taskId, sky: colorTasks.find(task => task.id.includes('sky-blue')).taskId, black: colorTasks.find(task => task.id.includes('black-from')).taskId },
  generated,
});
await fs.writeFile(recordPath, JSON.stringify(finalRecord, null, 2), 'utf8');

await Promise.all(Object.entries(canonical).map(([key, destination]) => fs.copyFile(generated[key].file, destination)));

const canonicalAfter = Object.fromEntries(await Promise.all(Object.entries(canonical).map(async ([key, file]) => [key, await inspectFile(file)])));
for (const key of Object.keys(canonical)) {
  const output = canonicalAfter[key];
  if (!isNativeFourKImage(output)) {
    throw new Error(`Canonical output is not 4K PNG: ${JSON.stringify(output)}`);
  }
  if (output.sha256 === finalRecord.canonicalBefore[key].sha256) {
    throw new Error(`Canonical hash did not update for ${key}: ${output.sha256}`);
  }
  if (output.sha256 !== generated[key].sha256 || output.sha256 !== await sha256File(generated[key].file)) {
    throw new Error(`Canonical copy hash mismatch for ${key}`);
  }
}

Object.assign(finalRecord, {
  state: 'success',
  canonicalAfter,
  finishedAt: new Date().toISOString(),
});
await fs.writeFile(recordPath, JSON.stringify(finalRecord, null, 2), 'utf8');

for (const [key, output] of Object.entries(canonicalAfter)) {
  console.log(`FINAL ${key} ${output.width}x${output.height} ${output.format} ${output.bytes} ${output.sha256} ${output.file}`);
}
console.log(`DONE ${runTag}`);
