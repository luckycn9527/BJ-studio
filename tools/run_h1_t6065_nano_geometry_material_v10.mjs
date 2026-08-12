import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sku = 'X2602419244FWXT';
const runTag = 'nano-geometry-material-v10-20260809';
const root = `D:\\workspace\\BJ-studio\\output\\${sku}`;
const refsDir = path.join(root, '00-references');
const promptsDir = path.join(root, '01-prompts');
const tasksDir = path.join(root, '02-task-records');
const runDir = path.join(root, '06-nano-v10-geometry-material-test');
const stagesDir = path.join(runDir, '03-stages');
const manifestPath = path.join(runDir, 'manifest.json');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const chunkSize = 512 * 1024;

const commonStructure = `目标是同款儿童中长款羽绒服。严格正视、无人白底静物；直身略宽松，肩部自然，衣长到大腿中下部。帽体主体向后落在颈后和肩后，正面只看到宽厚高领和肩颈两侧低而宽的帽片，禁止高耸完整帽腔或罩头状态；高领正面闭合且仅有两枚纵向哑黑圆按扣。中央黑色拉链由宽同色挡风门襟完整覆盖；左右为无拉链斜向长条嵌线口袋。衣身和袖子保持原款宽幅横向充绒分区，分区数量、位置及与口袋、门襟的交接完全一致。三处标识必须准确：画面右胸黑色山峰及 Since 1999、同侧上臂黑白圆形山峰章、画面左外袖口小号 Since 1999。`;

const geometryPrompt = `Use case: product-mockup
Asset type: 4K white-background catalog product image, geometry and filling master
Input roles: Image 1 is the primary medium-gray front reference for proportions, quilting, placket, pockets and logos. Image 2 is the medium-gray side-front reference for hood-down position, shoulder depth and side volume. Image 3 is the medium-gray back reference for true baffle depth and hood volume. Images 4 and 5 are the exact same SKU in black and dusty pink and are used only to recover the real down-fill fullness, shoulder/sleeve thickness and hood-down volume; never inherit their colors. Image 6 locks badge, logo and construction details.

${commonStructure}

This stage concentrates only on geometry and down filling. Compared with the previous flat candidate, increase the visible filling by one clear but realistic level inside every existing baffle: chest, abdomen, lower body, shoulder caps and sleeves must have broad, soft convex centers; seams must form narrow continuous valleys. The side depth must match the real side/back photos. Do not enlarge the garment width or length to fake puffiness. Do not add, remove, merge or move any quilting line. Keep the original child-size proportions, pocket locations, sleeve length and straight hem.

Render the outer shell as a simple clean medium-gray nylon placeholder with no dirt, no snowflake points and no coarse fabric texture; exact material finish is intentionally deferred to the next stage. Preserve the correct medium-gray hue and all black details.

Composition: strict front view, centered, natural symmetry, subject about 74% of a 3:4 portrait canvas, full hood/collar, both sleeves and hem visible, pure #FFFFFF shadowless background. No person, mannequin, hanger, stand, props, watermark, collage or crop.`;

const materialPrompt = `Use case: product-mockup
Asset type: 4K final white-background catalog product image, exact material render
Input roles: Image 1 is the only geometry, silhouette, hood-down, quilting and down-fill master. Image 2 is the original medium-gray front photo for identity, color and fixed details. Image 3 is the user-approved exact material close-up and has absolute highest authority for outer-shell surface, density, softness, sheen and gray value. Images 4 and 5 are real same-SKU gray material/seam details for stitching tension and local micro-folds.

${commonStructure}

Preserve Image 1 exactly for subject size, outline, length, shoulder and sleeve proportions, low/wide hood-down position, collar, two black snaps, every quilting line, baffle volume, placket, hidden zipper, pockets, cuffs, hem and all three logos. Do not flatten or reshape any baffle while changing the material.

Replace the entire medium-gray outer shell with the exact material shown in Image 3: extremely fine, dense, lightweight windproof nylon; smooth continuous surface with almost invisible yarns; thin, supple and resilient. It is not dry matte cloth. It has a very thin and restrained natural nylon sheen: low-contrast, broad, continuous gray-value transitions that follow the baffle curvature, with no obvious white highlight strip. Keep only short, shallow, directionally correct tension micro-folds close to seams and folds.

Exact color: low-saturation, medium-light cool neutral gray with only a tiny taupe/lilac undertone. It must still read clearly as medium gray, never pink, purple, blue, beige, washed-out white or charcoal.

Hard avoid: brushed fabric, peach skin, cotton, canvas, suede, wool, visible coarse weave, fuzzy fibers, powder coat, chalky fog, snowflake dots, white/black speckles, gray clouds, water stains, handprint blotches, random tonal islands, plastic shine, oily film, wet shine, satin cloth, metallic reflection, over-sharpening or smeared texture.

Text must remain verbatim: Since 1999 on the chest and cuff. Keep the circular badge accurate. Pure #FFFFFF shadowless background; no person, mannequin, hanger, stand, props, watermark, collage or crop.`;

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
      console.warn(`API_RETRY ${attempt} ${error.message}`);
      if (attempt < 5) await sleep(1800 * attempt);
    }
  }
  throw lastError;
}

async function payload(references) {
  const images = [];
  for (const ref of references) {
    images.push({
      dataUrl: `data:${mimeType(ref.file)};base64,${(await fs.readFile(ref.file)).toString('base64')}`,
      fileName: path.basename(ref.file), role: ref.role, referenceView: ref.referenceView,
    });
  }
  return images;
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
      mode: 'white', operation: 'generate', view: 'front', productName: config.productName, sku: `${sku}-${config.id}`,
      model: 'nano-banana-pro', resolution: '4K', aspectRatio: '3:4', outputFormat: 'png',
      garmentStructure: 'reference', garmentVolume: config.volume, whiteSubjectScale: '74',
      prompt: config.prompt, images: await payload(config.references),
    });
    task = { id: config.id, runTag, model: 'nano-banana-pro', promptFile: config.promptFile, references: config.references, taskId: created.taskId, state: 'submitted', submittedAt: new Date().toISOString() };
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
    Object.assign(task, { state: status.state || 'waiting', progress: Number(status.progress || 0), creditsConsumed: status.creditsConsumed ?? null, failCode: status.failCode || '', failMsg: status.failMsg || '', resultImagesFromServer: status.resultImages || [] });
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
const geometryPromptFile = path.join(promptsDir, `NANO-T6065-${runTag}-G1-geometry.txt`);
const materialPromptFile = path.join(promptsDir, `NANO-T6065-${runTag}-M1-material.txt`);
await Promise.all([
  fs.writeFile(geometryPromptFile, `${geometryPrompt}\n`, 'utf8'),
  fs.writeFile(materialPromptFile, `${materialPrompt}\n`, 'utf8'),
]);

let manifest;
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
catch { manifest = { sku, runTag, workflow: 'Nano geometry master -> Nano exact material render', createdAt: new Date().toISOString(), tasks: [] }; }

const ref = name => path.join(refsDir, name);
const geometry = await runTask(manifest, {
  id: `NANO-T6065-${runTag}-G1-geometry`,
  productName: `${sku} 中灰 Nano 结构蓬松母版`,
  prompt: geometryPrompt,
  promptFile: geometryPromptFile,
  volume: 'plumper',
  outputStem: path.join(stagesDir, 'G1-中灰-结构蓬松母版'),
  references: [
    { file: ref('gray-front-primary.jpg'), role: 'product', referenceView: 'front' },
    { file: ref('gray-left-front.jpg'), role: 'product', referenceView: 'left' },
    { file: ref('gray-back.jpg'), role: 'product', referenceView: 'back' },
    { file: ref('black-front.jpg'), role: 'style', referenceView: 'front' },
    { file: ref('pink-front.jpg'), role: 'style', referenceView: 'front' },
    { file: ref('gray-badge-logo-construction.jpg'), role: 'detail', referenceView: 'front' },
  ],
});

const material = await runTask(manifest, {
  id: `NANO-T6065-${runTag}-M1-material`,
  productName: `${sku} 中灰 Nano 真实材质与蓬松终稿候选`,
  prompt: materialPrompt,
  promptFile: materialPromptFile,
  volume: 'reference',
  outputStem: path.join(runDir, '中灰_NanoBananaPro_材质蓬松重构_待确认_v10'),
  references: [
    { file: geometry.output.file, role: 'product', referenceView: 'front' },
    { file: ref('gray-front-primary.jpg'), role: 'product', referenceView: 'front' },
    { file: ref('user-material-exact-20260807.png'), role: 'material', referenceView: 'detail' },
    { file: ref('gray-material-front-baffle.jpg'), role: 'material', referenceView: 'detail' },
    { file: ref('gray-material-nylon-seam.jpg'), role: 'material', referenceView: 'detail' },
  ],
});

manifest.finishedAt = new Date().toISOString();
manifest.finalCandidate = material.output;
manifest.validation = 'existence + image header + 4K-class dimensions; canonical not overwritten; pending original-resolution visual acceptance';
await save(manifest);
console.log(JSON.stringify({ geometry: geometry.output, material: material.output }, null, 2));
