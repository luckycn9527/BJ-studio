import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const runTag = 'nano-locked-geometry-material-v11-20260809';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const runDir = path.join(root, '07-nano-v11-locked-edit-test');
const stagesDir = path.join(runDir, '03-stages');
const manifestPath = path.join(runDir, 'manifest.json');
const v2 = path.join(root, '05-nano-direct-test', '中灰_NanoBananaPro_正确版型落帽蓬松_待确认_v2.jpg');
const exactMaterial = path.join(refsDir, 'user-material-exact-20260807.png');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const chunkSize = 512 * 1024;

const geometryPrompt = `Edit Image 1 conservatively. Image 1 and Image 2 are the same locked product master. This pass changes only hood resting position and down-fill fullness.

Keep every factual feature from the master pixel-faithful: medium-gray color; long child-size straight silhouette; garment width and length; shoulder line; sleeve length; all horizontal baffle seams; central covered zipper placket; two diagonal welt pockets; chest mountain + exact text "Since 1999"; left upper-arm round badge; left cuff text "Since 1999"; black inner cuffs; all snaps and stitching. Do not add, remove, move, resize or reinterpret any component.

Hood correction: the hood body is lowered and rests behind the neck and across the back of both shoulders. From the front it reads as a low, broad, relaxed hood-down ring behind the collar, not an upright hood cavity. Preserve the separate padded front collar with exactly two vertical black snaps and preserve the two side hood tabs with their existing hardware. Do not turn the hood into a stand collar and do not remove it.

Fill correction: increase true down loft by one realistic level without enlarging the coat outline. Each existing chest, torso and sleeve chamber has a broad smooth convex center projecting gently toward camera, with a narrow soft trough exactly on its existing seam. Shoulder caps and upper sleeves look evenly filled. Volume is low-frequency and cushion-like, not created by wrinkles, clouds, stains or harsh shading. Keep large panel faces calm and clean; allow only a few short shallow tension folds immediately beside seams.

Do not redesign or rerender the shell material in this pass. Keep the current clean gray shell, lighting, pure white background, subject scale and strict front view. One garment only; no person, mannequin, hanger, stand, shadow, prop, crop, collage or watermark.`;

const geometryRepair = '只改两项：1）帽体主体降低并落在颈后和两肩后方，正面只形成低而宽的落帽轮廓；保留独立的双黑扣立领和两侧帽片五金，不能把帽子删除或改成立领。2）所有现有充绒分格增加一个真实等级的均匀蓬松度，分格中心宽柔隆起、原缝线处形成窄浅谷；不扩大衣宽衣长，不增减或移动绗线。其余版型、门襟、口袋、Logo、颜色、材质、构图全部逐像素保持。';

const materialPrompt = `Edit Image 1 conservatively. Image 1 and Image 2 are identical and together are the absolute geometry/product master. Image 3 is the user's exact real fabric reference and controls only the outer-shell optical material. Image 4 is a real same-SKU gray close-up used only to confirm subtle seam tension.

Change only the medium-gray outer shell's optical finish. Preserve the master exactly for silhouette, low hood-down position, collar and two snaps, hood tabs and hardware, every quilting seam, every baffle's convex loft, shoulders, sleeves, length, placket, zipper, pockets, cuffs, hem, badge, all logos/text, subject scale, lighting direction and white background. Material replacement must not flatten, inflate, reshape or move any panel.

Required shell: smooth ultra-fine high-density lightweight down-jacket nylon, with yarns and weave essentially invisible at normal viewing distance. The finish is clean semi-dull nylon, not dead matte: each curved baffle carries a broad, very soft, continuous same-color reflection, only a small 3-6% value lift, with feathered boundaries and no white highlight stripe. Shadow-to-highlight transitions follow the large convex fill volume continuously. The surface is dense, thin, supple and slightly crisp; large areas remain even and clean. At seams retain only a few short shallow directional tension micro-folds.

Match Image 3's neutral medium gray and its restrained smooth sheen. It must read gray, not mauve, purple, pink, beige, blue, charcoal or washed-out white.

Hard exclusions: powdery or chalky coating, dirty fog, snowflake dots, white/black speckles, cloudy mottling, random tonal islands, visible canvas weave, fuzzy fibers, peach skin, brushed cloth, suede, cotton, paper, plastic, rubber, wet/oily shine, metallic or satin glare, long bright bands, noisy sharpening and dense random wrinkles. Do not redraw logos or text. Output one complete clean front-view garment on pure #FFFFFF with no shadow, person, mannequin, hanger, prop, collage, crop or watermark.`;

const materialRepair = '只替换整件中灰外层的光学材质，不改任何结构和体积：严格复制材质参考的超细高密轻薄羽绒尼龙，正常距离不可见织纹，表面干净均匀；具有克制的半哑微光，每个鼓包仅出现随曲率连续变化、边界宽柔、同色的3%-6%明度提升，不能死哑，也不能出现白色亮带、油亮或缎面光。彻底去除粉蜡、灰雾、雪花点、脏斑、云斑、颗粒、织纹和随机皱褶。第一张的落帽、双扣领、帽片、绗线、蓬松鼓包、版型、门襟、口袋、袖章、三处文字、颜色与白底逐像素锁定。';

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
      const result = await response.json();
      if (!response.ok || !result?.ok) throw new Error(result?.message || `HTTP ${response.status}`);
      return result.data;
    } catch (error) {
      lastError = error;
      console.warn(`API_RETRY ${attempt} ${error.message}`);
      if (attempt < 5) await sleep(1800 * attempt);
    }
  }
  throw lastError;
}

async function imagePayload(references) {
  return Promise.all(references.map(async reference => ({
    dataUrl: `data:${mimeType(reference.file)};base64,${(await fs.readFile(reference.file)).toString('base64')}`,
    fileName: path.basename(reference.file),
    role: reference.role,
    referenceView: reference.referenceView,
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

async function download(url, outputStem) {
  const first = await fetchChunk(url, 0, chunkSize - 1);
  const match = /bytes\s+0-(\d+)\/(\d+)/i.exec(first.contentRange);
  const total = match ? Number(match[2]) : first.buffer.length;
  const chunks = [first.buffer];
  let offset = first.buffer.length;
  while (offset < total) {
    const next = await fetchChunk(url, offset, Math.min(total - 1, offset + chunkSize - 1));
    if (!next.buffer.length) throw new Error(`empty chunk at ${offset}`);
    chunks.push(next.buffer);
    offset += next.buffer.length;
  }
  const buffer = Buffer.concat(chunks, total);
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error('unsupported image output');
  const extension = metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`;
  const file = `${outputStem}${extension}`;
  await fs.writeFile(file, buffer);
  return { file, width: metadata.width, height: metadata.height, format: metadata.format, bytes: buffer.length, sha256: createHash('sha256').update(buffer).digest('hex') };
}

async function save(manifest) {
  manifest.updatedAt = new Date().toISOString();
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
  for (const task of manifest.tasks) {
    await fs.writeFile(path.join(tasksDir, `${task.id}.json`), JSON.stringify(task, null, 2), 'utf8');
  }
}

async function runTask(manifest, config) {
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
      garmentStructure: 'reference', garmentVolume: config.volume, whiteSubjectScale: '74',
      prompt: config.prompt, images: await imagePayload(config.references),
    });
    task = { id: config.id, runTag, model: 'nano-banana-pro', operation: 'repair', promptFile: config.promptFile, repairInstruction: config.repairInstruction, references: config.references, taskId: created.taskId, state: 'submitted', submittedAt: new Date().toISOString() };
    manifest.tasks.push(task);
    await save(manifest);
    console.log(`SUBMIT ${config.id} ${task.taskId}`);
  } else {
    console.log(`RESUME ${config.id} ${task.taskId}`);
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
const geometryPromptFile = path.join(promptsDir, `NANO-T6065-${runTag}-G1-locked-geometry.txt`);
const materialPromptFile = path.join(promptsDir, `NANO-T6065-${runTag}-M1-locked-material.txt`);
await Promise.all([
  fs.writeFile(geometryPromptFile, `${geometryPrompt}\n`, 'utf8'),
  fs.writeFile(materialPromptFile, `${materialPrompt}\n`, 'utf8'),
]);

let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
catch { manifest = { sku, runTag, workflow: 'Nano locked geometry repair -> Nano locked material repair', createdAt: new Date().toISOString(), tasks: [] }; }

const geometry = await runTask(manifest, {
  id: `NANO-T6065-${runTag}-G1-locked-geometry`,
  productName: `${sku} 中灰 锁版落帽蓬松修复`, prompt: geometryPrompt, promptFile: geometryPromptFile,
  repairInstruction: geometryRepair, volume: 'plumper', outputStem: path.join(stagesDir, 'G1-中灰-锁版落帽蓬松'),
  references: [
    { file: v2, role: 'target', referenceView: 'front' },
    { file: v2, role: 'product', referenceView: 'front' },
  ],
});

const material = await runTask(manifest, {
  id: `NANO-T6065-${runTag}-M1-locked-material`,
  productName: `${sku} 中灰 锁体积真实尼龙修复`, prompt: materialPrompt, promptFile: materialPromptFile,
  repairInstruction: materialRepair, volume: 'reference', outputStem: path.join(runDir, '中灰_NanoBananaPro_锁版材质蓬松_待确认_v11'),
  references: [
    { file: geometry.output.file, role: 'target', referenceView: 'front' },
    { file: geometry.output.file, role: 'product', referenceView: 'front' },
    { file: exactMaterial, role: 'material', referenceView: 'detail' },
    { file: path.join(refsDir, 'gray-material-nylon-seam.jpg'), role: 'detail', referenceView: 'detail' },
  ],
});

manifest.finishedAt = new Date().toISOString();
manifest.finalCandidate = material.output;
manifest.validation = 'non-destructive candidate; file/header/dimensions recorded; requires original-resolution visual review';
await save(manifest);
console.log(JSON.stringify({ geometry: geometry.output, material: material.output }, null, 2));
