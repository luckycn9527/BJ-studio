import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const runTag = 'nano-hood-sheen-v12-20260809';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const runDir = path.join(root, '08-nano-v12-hood-sheen-test');
const stagesDir = path.join(runDir, '03-stages');
const manifestFile = path.join(runDir, 'manifest.json');
const v11 = path.join(root, '07-nano-v11-locked-edit-test', '中灰_NanoBananaPro_锁版材质蓬松_待确认_v11.jpg');
const blackHood = path.join(refsDir, 'black-front.jpg');
const exactMaterial = path.join(refsDir, 'user-material-exact-20260807.png');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const chunkSize = 512 * 1024;

const hoodPrompt = `Perform a minimal hood-position correction on Image 1. Images 1 and 2 are identical locked masters. Image 3 is the exact same SKU in black and is used only to understand how this detachable hood rests down behind the collar and shoulders. Ignore Image 3's black color, child, pose, body, lighting and composition.

Keep Image 1 unchanged everywhere except the rear hood body. The padded front collar remains exactly where it is, with exactly two vertical black snaps. Both side hood tabs and all existing snaps/grommets remain. Lower and collapse only the large rear hood crown backward behind the neck: its top back edge must sit at or slightly below the top edge of the front collar, creating a low broad shallow arc behind the collar and shoulder line. Do not show a tall oval hood opening, upright halo, raised hood cavity or visor. The hood must remain clearly present, attached and padded; do not delete it or convert it into a collar.

Pixel-lock the coat's medium-gray color, clean nylon finish, long silhouette, width, length, shoulders, sleeves, every baffle seam, all existing broad convex down loft, placket, zipper, pockets, cuffs, hem, badge, all logos and exact "Since 1999" text, pure-white background, scale and front view. No other edit.`;
const hoodRepair = '只降低后方帽体：参考第3张同款黑色实拍的落帽关系，把大帽冠向颈后和两肩后方塌落；后帽最高边不得高于前方双扣领顶边，只显示低、宽、浅的弧形落帽。前方独立双黑扣领、两侧帽片及五金全部保留，禁止删帽、改成立领或形成高耸椭圆帽腔。除后帽轮廓外，材质、蓬松鼓包、绗线、版型、门襟、口袋、Logo、颜色、构图逐像素不变。';

const sheenPrompt = `Perform one minimal optical-surface correction on Image 1. Images 1 and 2 are identical locked product/geometry masters. Image 3 is the user's exact real shell-material close-up and controls only the optical finish of the medium-gray outer nylon.

The current shell is too dry and matte. Replace only that dry finish with visibly smooth, dense, ultra-fine lightweight down-jacket nylon matching Image 3. At normal viewing distance no yarn, weave, fuzz, powder or grain is visible. Add a restrained but clearly readable technical-nylon sheen: broad continuous same-color reflections following each baffle's convex curvature, approximately 8-10% lighter than the local midtone, with extremely soft feathered edges. These reflections are low-frequency and directional, never small spots or random mottling. Keep shadows and highlights neutral gray; no white bands and no purple/pink shift. Large faces stay clean and even, with only a few short shallow seam-tension folds.

Absolutely lock the low rear hood, collar and two snaps, hood tabs, silhouette, width, length, shoulders, sleeves, every seam, every baffle's existing loft, placket, zipper, pockets, cuffs, hem, badge, all logos and exact text, color family, subject scale and pure-white background. Do not flatten, inflate, reshape or redraw anything.

Reject: dead matte cloth, powder/chalk, gray fog, dirty snowflake dots, white/black speckles, cloudy islands, visible weave, fibers, peach skin, brushed cloth, canvas, suede, plastic, oily/wet shine, satin glare, metallic reflection, hard long highlight bands, noisy sharpening, dense wrinkles, stains, handprints or recoloring.`;
const sheenRepair = '当前材质过于干哑，只修正外层光学表面：严格复制第3张真实面料的平滑超细高密轻薄尼龙；正常距离完全看不到织纹、绒毛、粉粒。每个鼓包增加清晰但克制的宽柔连续同色反光，局部明度提升约8%-10%，边界极软并随鼓包曲率变化；不能出现白亮带、油光、缎面光或紫粉色偏。删除粉蜡、灰雾、雪花点、云斑、颗粒和密集随机皱纹。落帽、双扣领、帽片、体积、版型、绗线、门襟、口袋、Logo、文字、颜色与白底全部锁定。';

function mime(file) {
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
      const result = await response.json();
      if (!response.ok || !result?.ok) throw new Error(result?.message || `HTTP ${response.status}`);
      return result.data;
    } catch (error) {
      lastError = error;
      if (attempt < 5) await sleep(1800 * attempt);
    }
  }
  throw lastError;
}

async function encode(references) {
  return Promise.all(references.map(async ref => ({
    dataUrl: `data:${mime(ref.file)};base64,${(await fs.readFile(ref.file)).toString('base64')}`,
    fileName: path.basename(ref.file), role: ref.role, referenceView: ref.referenceView,
  })));
}

async function fetchChunk(url, start, end) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8', Range: `bytes=${start}-${end}`, 'User-Agent': 'BJ-Studio/1.0 image-download' },
    signal: AbortSignal.timeout(90_000),
  });
  if (!response.ok && response.status !== 206) throw new Error(`DOWNLOAD HTTP ${response.status}`);
  return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
}

async function download(url, stem) {
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const match = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = match ? Number(match[2]) : first.buffer.length;
  const chunks = [first.buffer];
  let offset = first.buffer.length;
  while (offset < total) {
    const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1));
    chunks.push(next.buffer);
    offset += next.buffer.length;
  }
  const buffer = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error('unsupported image output');
  const file = `${stem}${metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`}`;
  await fs.writeFile(file, buffer);
  return { file, width: metadata.width, height: metadata.height, format: metadata.format, bytes: buffer.length, sha256: createHash('sha256').update(buffer).digest('hex') };
}

async function save(manifest) {
  manifest.updatedAt = new Date().toISOString();
  await fs.writeFile(manifestFile, JSON.stringify(manifest, null, 2), 'utf8');
  for (const task of manifest.tasks) await fs.writeFile(path.join(tasksDir, `${task.id}.json`), JSON.stringify(task, null, 2), 'utf8');
}

async function run(manifest, config) {
  let task = manifest.tasks.find(item => item.id === config.id);
  if (task?.state === 'success' && task.output?.file) {
    try { await fs.access(task.output.file); return task; } catch {}
  }
  if (!task || ['fail', 'failed', 'error'].includes(task.state)) {
    manifest.tasks = manifest.tasks.filter(item => item.id !== config.id);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white', operation: 'repair', repairInstruction: config.repairInstruction,
      view: 'front', productName: config.productName, sku: `${sku}-${config.id}`,
      model: 'nano-banana-pro', resolution: '4K', aspectRatio: '3:4', outputFormat: 'png',
      garmentStructure: 'reference', garmentVolume: 'reference', whiteSubjectScale: '74',
      prompt: config.prompt, images: await encode(config.references),
    });
    task = { id: config.id, runTag, model: 'nano-banana-pro', operation: 'repair', promptFile: config.promptFile, repairInstruction: config.repairInstruction, references: config.references, taskId: created.taskId, state: 'submitted', submittedAt: new Date().toISOString() };
    manifest.tasks.push(task);
    await save(manifest);
    console.log(`SUBMIT ${config.id} ${task.taskId}`);
  }
  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(task.taskId)}`);
    Object.assign(task, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', requestModel: status.requestModel || '', requestResolution: status.requestResolution || '', requestAspectRatio: status.requestAspectRatio || '', resultImagesFromServer: status.resultImages || [] });
    console.log(`POLL ${config.id} ${task.state}`);
    if (task.state === 'success') {
      task.output = await download(status.resultUrls?.[0], config.outputStem);
      task.finishedAt = new Date().toISOString();
      await save(manifest);
      return task;
    }
    await save(manifest);
    if (['fail', 'failed', 'error'].includes(task.state)) throw new Error(`${config.id}: ${task.failCode} ${task.failMsg}`.trim());
  }
  throw new Error(`${config.id}: timeout`);
}

await Promise.all([promptsDir, tasksDir, runDir, stagesDir].map(dir => fs.mkdir(dir, { recursive: true })));
const hoodPromptFile = path.join(promptsDir, `NANO-T6065-${runTag}-H1-hood.txt`);
const sheenPromptFile = path.join(promptsDir, `NANO-T6065-${runTag}-S1-sheen.txt`);
await Promise.all([fs.writeFile(hoodPromptFile, `${hoodPrompt}\n`, 'utf8'), fs.writeFile(sheenPromptFile, `${sheenPrompt}\n`, 'utf8')]);
let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestFile, 'utf8')); }
catch { manifest = { sku, runTag, workflow: 'Nano hood-only edit -> Nano sheen-only edit', createdAt: new Date().toISOString(), tasks: [] }; }

const hood = await run(manifest, {
  id: `NANO-T6065-${runTag}-H1-hood`, productName: `${sku} 中灰 同款实拍约束落帽`,
  prompt: hoodPrompt, promptFile: hoodPromptFile, repairInstruction: hoodRepair,
  outputStem: path.join(stagesDir, 'H1-中灰-同款实拍约束落帽'),
  references: [
    { file: v11, role: 'target', referenceView: 'front' },
    { file: v11, role: 'product', referenceView: 'front' },
    { file: blackHood, role: 'hood', referenceView: 'front' },
  ],
});

const sheen = await run(manifest, {
  id: `NANO-T6065-${runTag}-S1-sheen`, productName: `${sku} 中灰 克制尼龙微光`,
  prompt: sheenPrompt, promptFile: sheenPromptFile, repairInstruction: sheenRepair,
  outputStem: path.join(runDir, '中灰_NanoBananaPro_落帽蓬松尼龙微光_待确认_v12'),
  references: [
    { file: hood.output.file, role: 'target', referenceView: 'front' },
    { file: hood.output.file, role: 'product', referenceView: 'front' },
    { file: exactMaterial, role: 'material', referenceView: 'detail' },
  ],
});

manifest.finishedAt = new Date().toISOString();
manifest.finalCandidate = sheen.output;
manifest.validation = 'non-destructive candidate; file/header/dimensions recorded; requires original-resolution visual review';
await save(manifest);
console.log(JSON.stringify({ hood: hood.output, sheen: sheen.output }, null, 2));
