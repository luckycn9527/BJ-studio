import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const runTag = 'material-luster-20260807-a91f';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const chunkSize = 512 * 1024;
const maxTaskAttempts = 3;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

const finalFiles = {
  midGray: path.join(root, '中灰_正面静物白底_H1_4K.png'),
  dustyPink: path.join(root, '灰粉色_正面静物白底_4K.png'),
  mineralBlue: path.join(root, '矿蓝色_正面静物白底_4K.png'),
  black: path.join(root, '黑色_正面静物白底_4K.png'),
};
const baselineFile = path.join(tasksDir, `REPAIR-T6065-${runTag}-baseline.json`);
const verificationFile = path.join(tasksDir, `REPAIR-T6065-${runTag}-verification.json`);

const structureLock = `第 1 张当前中灰正面静物白底 H1 终稿是本次编辑的唯一结构与构图母版。严格锁定它的正面视角、画面位置、主体大小、外轮廓、中长衣长、肩宽、袖型、帽体与高领、帽片、宽门襟、隐藏中央拉链、两侧斜向无拉链嵌线口袋、所有横向绗线的数量与位置、每格羽绒体积、袖口、下摆、三处固定 Logo/文字、黑色内里与辅料、光影方向、纯白背景。禁止改变、增删、移动、镜像、重写或重画任何结构、绗线、口袋、拉链、帽领、Logo、文字和羽绒体积。`;
const materialTarget = `真实面料必须按同品号中灰实拍与裁片恢复为平整、均匀、细腻的高密轻量尼龙：低光泽到极轻缎面光泽，大面综合色均匀、干净、平顺，只有宽、柔、低对比的漫射亮部，并保留轻薄柔软的真实相机质感。彻底清除纵向或块状云雾明暗、斑驳色块、粉蜡、涂抹、水波、油膜、人工喷涂颗粒、假织纹、塑料壳高光、局部过曝和过度锐化；不得磨成无细节 CGI 平面。`;
const stitchTarget = `缝线和压线必须按中灰实拍恢复为细、连续、整齐、低对比的真实线迹；绗线凹槽窄而自然，压线附近只允许少量短、浅、不规则且符合缝制受力的微褶。清除沿横向绗线重复出现的机械锯齿皱缩、鱼骨纹、密集针脚阴影、深沟槽、规则波纹和成排收缩褶。不得移动、拉直、增删或合并任何现有绗线，不得改变羽绒格宽度和蓬松体积。`;
const cleanOutput = '只输出一件完整正面静物白底商品，无人物、无人台、无衣架、无支架、无道具、无额外文字、无水印、无拼图、无裁切；纯白 #FFFFFF 背景与原图一致。';

const basePrompt = `精确对象编辑：只对第 1 张当前中灰正面静物白底 H1 终稿执行“面料质感、材质光泽与缝线收缩”精修，不是重新生成或重新设计商品。第 1 张是唯一结构、构图、颜色、羽绒体积和白底母版；第 2、3 张同品号中灰完整实拍用于复核真实中灰综合色、成衣面料与自然受力；第 4、5 张中灰面料/缝线局部对尼龙表面、反光、压线和针迹拥有最高材质权重；第 6 张只复核 Logo 周围真实面料与缝制细节。

当前需要修复的问题仅限材质呈现：大面存在云雾斑、粉蜡、涂抹、水波或人工颗粒，局部光泽像塑料壳，横向压线附近存在机械重复的缝线皱缩。把这些问题替换成真实、均匀、细腻的高密轻量尼龙与克制线迹。

中灰综合色保持第 1 张不变，不漂白、不偏米黄、不偏粉、不偏蓝、不压成深炭灰；同色门襟、帽体与缝线保持一致，三处固定标识、黑色内里、黑色拉链、按扣与五金保持原样。

${materialTarget}

${stitchTarget}

${structureLock}

编辑范围最小化：只修改面料表面反光、人工伪影、针迹呈现与压线附近不真实的机械皱缩。结构、颜色、缝线位置、口袋、拉链、帽领、Logo、羽绒体积、构图和白底全部不变。${cleanOutput}`;

function colorPrompt(name, colorDescription) {
  return `严格换色与材质继承任务：把第 1 张已经完成面料质感、材质光泽与缝线优化的中灰终稿换成第 2、3 张同品号实拍/裁片所示的“${name}”。第 1 张是唯一结构、构图、羽绒体积、材质、光泽、缝线和白底母版；必须完整继承其平整均匀的高密轻量尼龙、低光泽到极轻缎面光泽、细连续低对比线迹和少量自然受力微褶。绝不能重新出现云雾斑、粉蜡、涂抹、水波、人工颗粒、塑料高光、规则锯齿皱缩、鱼骨纹或机械重复波纹。

第 2 张完整实拍和第 3 张颜色/面料裁片只提供 ${name} 的综合色相、明度、饱和度以及同色辅料颜色，不继承人物、姿势、背景、形变、褶皱或遮挡。颜色标准：${colorDescription}

换色仅覆盖外层面料、帽体、同色门襟与包边、同色缝线等本来随衣身配色变化的辅料；画面右胸山峰 “Since 1999”、同侧上臂黑白圆章、画面左袖口小号 “Since 1999”、黑色内里、黑色拉链、按扣与五金严格按第 1 张和该色实拍保持，不得增删、镜像、移位或重写。

${structureLock}

${materialTarget}

${stitchTarget}

只改综合色及同色辅料，不改变第 1 张任何结构、构图、材质、缝线位置、口袋、Logo、羽绒体积、光影方向和纯白背景。${cleanOutput}`;
}

function mimeType(file) {
  const extension = path.extname(file).toLowerCase();
  return extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg';
}

async function sha256File(file) {
  return createHash('sha256').update(await fs.readFile(file)).digest('hex');
}

async function inspectImage(file) {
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

function assertExpectedFourK(result, label) {
  const ratio = result.width / result.height;
  if (result.format !== 'png') throw new Error(`${label} expected PNG, received ${result.format}`);
  if (result.width < 2400 || result.height < 3200 || Math.abs(ratio - 0.75) > 0.02) {
    throw new Error(`${label} expected portrait 4K-class 3:4 PNG, received ${result.width}x${result.height}`);
  }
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
      console.warn(`API_RETRY ${method} ${url} attempt=${attempt} error=${error.message}`);
      if (attempt < 5) await sleep(1800 * attempt);
    }
  }
  throw lastError;
}

async function fetchChunk(url, start, end) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, {
        redirect: 'follow',
        headers: {
          Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8',
          Range: `bytes=${start}-${end}`,
          'User-Agent': 'BJ-Studio/1.0 image-download',
        },
        signal: AbortSignal.timeout(90_000),
      });
      if (!response.ok && response.status !== 206) throw new Error(`HTTP ${response.status}`);
      return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
    } catch (error) {
      lastError = error;
      console.warn(`DOWNLOAD_RETRY range=${start}-${end} attempt=${attempt} error=${error.message}`);
      if (attempt < 5) await sleep(1500 * attempt);
    }
  }
  throw lastError;
}

async function downloadRanged(url, outputStem, label) {
  if (!url) throw new Error(`${label} success response has no result URL`);
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const range = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = range ? Number(range[2]) : first.buffer.length;
  const chunks = [first.buffer];
  let offset = first.buffer.length;
  while (offset < total) {
    const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1));
    if (!next.buffer.length) throw new Error(`${label} empty download chunk at ${offset}`);
    chunks.push(next.buffer);
    offset += next.buffer.length;
  }
  const buffer = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error(`${label} downloaded output is not a supported image`);
  const extension = metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`;
  const outputPath = `${outputStem}${extension}`;
  const result = {
    file: outputPath,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
  assertExpectedFourK(result, label);
  await fs.writeFile(outputPath, buffer);
  return result;
}

async function saveRecord(file, record) {
  record.updatedAt = new Date().toISOString();
  await fs.writeFile(file, JSON.stringify(record, null, 2), 'utf8');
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

async function runTask(config) {
  const promptFile = path.join(promptsDir, `${config.id}.txt`);
  const taskFile = path.join(tasksDir, `${config.id}.json`);
  await fs.writeFile(promptFile, `${config.prompt}\n`, 'utf8');
  let record;
  try { record = JSON.parse(await fs.readFile(taskFile, 'utf8')); } catch {
    record = { id: config.id, runTag, phase: config.phase, model: 'gpt-image-2-image-to-image', promptFile, attempts: [] };
  }

  if (record.state === 'success' && record.output?.file) {
    try {
      const existing = await inspectImage(record.output.file);
      assertExpectedFourK(existing, config.id);
      console.log(`SKIP ${config.id} success ${record.output.file}`);
      return record;
    } catch {}
  }

  for (;;) {
    let attempt = record.attempts.at(-1);
    if (!attempt || ['fail', 'failed', 'error'].includes(attempt.state)) {
      if (record.attempts.length >= maxTaskAttempts) {
        throw new Error(`${config.id} exhausted ${maxTaskAttempts} task attempts: ${attempt?.failCode || ''} ${attempt?.failMsg || ''}`.trim());
      }
      const attemptNumber = record.attempts.length + 1;
      const references = await config.references();
      console.log(`SUBMIT ${config.id} attempt=${attemptNumber}`);
      const created = await apiJson('POST', `${api}/tasks`, {
        mode: 'white',
        operation: 'repair',
        repairInstruction: config.repairInstruction,
        view: 'front',
        productName: config.productName,
        sku: `${sku}-${config.id}-attempt-${attemptNumber}`,
        model: 'gpt-image-2-image-to-image',
        resolution: '4K',
        aspectRatio: '3:4',
        outputFormat: 'png',
        garmentStructure: 'reference',
        garmentVolume: 'reference',
        whiteSubjectScale: '74',
        prompt: config.prompt,
        images: await imagePayload(references),
      });
      attempt = {
        attempt: attemptNumber,
        taskId: created.taskId,
        state: 'submitted',
        references,
        submittedAt: new Date().toISOString(),
      };
      record.attempts.push(attempt);
      record.state = 'submitted';
      await saveRecord(taskFile, record);
    } else {
      console.log(`RESUME ${config.id} attempt=${attempt.attempt} taskId=${attempt.taskId}`);
    }

    const deadline = Date.now() + 45 * 60 * 1000;
    let retryTask = false;
    while (Date.now() < deadline) {
      await sleep(12_000);
      const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(attempt.taskId)}`);
      Object.assign(attempt, {
        state: status.state || 'waiting',
        progress: Number(status.progress || 0),
        creditsConsumed: status.creditsConsumed ?? null,
        failCode: status.failCode || '',
        failMsg: status.failMsg || '',
        resultImagesFromServer: status.resultImages || [],
      });
      record.state = attempt.state;
      console.log(`POLL ${config.id} attempt=${attempt.attempt} state=${attempt.state} progress=${attempt.progress}`);
      if (attempt.state === 'success') {
        record.output = await downloadRanged(status.resultUrls?.[0], config.outputStem, config.id);
        attempt.finishedAt = new Date().toISOString();
        record.finishedAt = attempt.finishedAt;
        await saveRecord(taskFile, record);
        return record;
      }
      if (['fail', 'failed', 'error'].includes(attempt.state)) {
        attempt.finishedAt = new Date().toISOString();
        await saveRecord(taskFile, record);
        console.warn(`TASK_RETRY ${config.id} attempt=${attempt.attempt} code=${attempt.failCode} message=${attempt.failMsg}`);
        retryTask = true;
        break;
      }
      await saveRecord(taskFile, record);
    }
    if (retryTask) {
      await sleep(3000);
      continue;
    }
    throw new Error(`${config.id} poll timeout; rerun this script to resume task ${attempt.taskId}`);
  }
}

async function loadOrCreateBaseline() {
  try { return JSON.parse(await fs.readFile(baselineFile, 'utf8')); } catch {}
  const outputs = {};
  for (const [key, file] of Object.entries(finalFiles)) outputs[key] = await inspectImage(file);
  const baseline = { sku, runTag, capturedAt: new Date().toISOString(), outputs };
  await fs.writeFile(baselineFile, JSON.stringify(baseline, null, 2), 'utf8');
  return baseline;
}

await Promise.all([root, promptsDir, tasksDir].map(dir => fs.mkdir(dir, { recursive: true })));
const baseline = await loadOrCreateBaseline();
const ref = name => path.join(refsDir, name);
const reference = (file, role, referenceView) => ({ file, role, referenceView });

const base = await runTask({
  id: `REPAIR-T6065-mid-gray-${runTag}`,
  phase: 'mid-gray-material-luster',
  prompt: basePrompt,
  repairInstruction: '只修复当前中灰终稿的面料质感、材质光泽和机械缝线皱缩：恢复平整、均匀、细腻、低光泽到极轻缎面光泽的高密轻量尼龙；清除云雾斑、粉蜡、涂抹、水波、人工颗粒、塑料高光和规则皱缩。结构、颜色、缝线位置、口袋、拉链、帽领、Logo、羽绒体积、构图和白底不变。',
  productName: `${sku} 中灰面料质感与材质光泽精修`,
  outputStem: path.join(root, `中灰_正面静物白底_H1_4K_材质光泽修复_${runTag}`),
  references: async () => [
    reference(finalFiles.midGray, 'target', 'front'),
    reference(ref('gray-front-primary.jpg'), 'product', 'front'),
    reference(ref('gray-left-front.jpg'), 'product', 'left'),
    reference(ref('gray-material-front-baffle.jpg'), 'material', 'detail'),
    reference(ref('gray-material-nylon-seam.jpg'), 'material', 'detail'),
    reference(ref('gray-logo-material-detail.jpg'), 'detail', 'front'),
  ],
});

const colors = [
  {
    key: 'dustyPink',
    id: `REPAIR-T6065-dusty-pink-${runTag}`,
    name: '灰粉色',
    description: '低饱和、柔和克制的灰粉色，带轻微冷灰/藕粉底调；不得漂白、偏橙、偏桃红、偏肉色或变成高饱和糖果粉。',
    front: 'pink-front.jpg',
    detail: 'pink-color-detail.jpg',
  },
  {
    key: 'mineralBlue',
    id: `REPAIR-T6065-mineral-blue-${runTag}`,
    name: '矿蓝色',
    description: '按实拍的低到中饱和矿物蓝综合色，保持冷静、干净且有真实明暗层次；不得偏紫、偏青绿、漂成浅灰蓝或压成藏青。',
    front: 'blue-front.jpg',
    detail: 'blue-color-detail.jpg',
  },
  {
    key: 'black',
    id: `REPAIR-T6065-black-${runTag}`,
    name: '黑色',
    description: '深而中性的柔和黑色，低光泽，暗部仍清楚保留绗线、压线、缝线和轻尼龙层次；不得偏藏蓝、偏紫、漂成炭灰或压成无细节死黑。',
    front: 'black-front.jpg',
    detail: 'black-color-detail.jpg',
  },
];

const colorRecords = await Promise.all(colors.map(color => runTask({
  id: color.id,
  phase: 'strict-color-from-repaired-mid-gray',
  prompt: colorPrompt(color.name, color.description),
  repairInstruction: `只把修复后的中灰母版换成实拍${color.name}及同色辅料；完整继承平整均匀的低光泽高密轻尼龙、细连续低对比缝线和少量自然微褶，绝不重新出现云斑、粉蜡、涂抹、水波、人工颗粒、塑料高光或机械皱缩。结构、缝线位置、口袋、拉链、帽领、Logo、羽绒体积、构图和白底不变。`,
  productName: `${sku} ${color.name} 材质继承严格换色`,
  outputStem: path.join(root, `${color.name}_正面静物白底_4K_材质光泽修复_${runTag}`),
  references: async () => [
    reference(base.output.file, 'target', 'front'),
    reference(ref(color.front), 'product', 'front'),
    reference(ref(color.detail), 'material', 'detail'),
  ],
})));

const sources = {
  midGray: base.output.file,
  dustyPink: colorRecords[0].output.file,
  mineralBlue: colorRecords[1].output.file,
  black: colorRecords[2].output.file,
};
for (const [key, source] of Object.entries(sources)) {
  await fs.copyFile(source, finalFiles[key]);
}

const outputs = {};
for (const [key, file] of Object.entries(finalFiles)) {
  const result = await inspectImage(file);
  assertExpectedFourK(result, key);
  result.previousSha256 = baseline.outputs[key]?.sha256 || '';
  result.hashUpdated = Boolean(result.previousSha256 && result.previousSha256 !== result.sha256);
  if (!result.hashUpdated) throw new Error(`${path.basename(file)} hash did not update from baseline`);
  outputs[key] = result;
}

const verification = {
  sku,
  runTag,
  status: 'success',
  verifiedAt: new Date().toISOString(),
  validation: 'existence + PNG header + 4K-class 3:4 dimensions + SHA-256 changed; no visual iteration performed',
  taskIds: [base, ...colorRecords].flatMap(record => record.attempts.map(attempt => ({ id: record.id, attempt: attempt.attempt, taskId: attempt.taskId, state: attempt.state }))),
  outputs,
};
await fs.writeFile(verificationFile, JSON.stringify(verification, null, 2), 'utf8');
console.log(`DONE ${root}`);
console.log(JSON.stringify(verification, null, 2));
