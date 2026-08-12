import http from 'node:http';
import path from 'node:path';
import fs from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { inspectRemoteImage } from './image-metadata.mjs';

const projectDir = path.dirname(fileURLToPath(import.meta.url));
const prototypeDir = path.join(projectDir, 'prototype');

async function loadLocalEnv() {
  try {
    const contents = await fs.readFile(path.join(projectDir, '.env'), 'utf8');
    contents.split(/\r?\n/).forEach(line => {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
      if (!match || match[1].startsWith('#') || process.env[match[1]] !== undefined) return;
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
        value = value.slice(1, -1);
      }
      process.env[match[1]] = value;
    });
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}

await loadLocalEnv();

const port = Number(process.env.PORT || 8765);
const host = process.env.HOST || '127.0.0.1';
const kieApiKey = (process.env.KIE_API_KEY || '').trim();
const kieCallbackUrl = (process.env.KIE_CALLBACK_URL || '').trim();
const trustProxy = /^(1|true|yes)$/i.test(process.env.TRUST_PROXY || '');
const kieRequestTimeoutMs = Math.min(300_000, Math.max(60_000, Number(process.env.KIE_REQUEST_TIMEOUT_MS || 180_000) || 180_000));
const maxBodyBytes = 80 * 1024 * 1024;
const maxUploadBytes = 8 * 1024 * 1024;
const allowedModes = new Set(['white', 'tryon', 'detail-workflow', 'product-detail-image', 'product-detail', 'model-master', 'precise-edit']);
const allowedRatios = new Set(['1:1', '2:3', '3:2', '3:4', '4:3', '4:5', '5:4', '9:16', '16:9', '21:9', 'auto']);
const allowedKieModels = new Set(['google/nano-banana-edit', 'nano-banana-pro', 'nano-banana-2', 'gpt-image-2-image-to-image']);
const productDetailImageModuleIds = new Set([
  'whole-garment', 'hood-collar', 'cuff-sleeve', 'zipper-hardware', 'pocket-structure',
  'quilting-stitching', 'logo-badge', 'drawstring-adjuster', 'inner-strap', 'fabric-texture',
  'water-repellent', 'custom-detail',
  'cuff', 'collar', 'zipper', 'stitching', 'pocket', 'logo', 'sleeve-logo', 'hem',
  'drawstring', 'fabric', 'waterproof-fabric', 'hood', 'pocket-cuff'
]);
const identityPreservingKieModel = 'gpt-image-2-image-to-image';
const allowedResolutions = new Set(['1K', '2K', '4K']);
const resolutionKieModels = new Set(['nano-banana-pro', 'nano-banana-2', 'gpt-image-2-image-to-image']);
const allowedOutputFormats = new Set(['png', 'jpg']);
const allowedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);
const uploadCacheTtlMs = 18 * 60 * 60 * 1000;
const whiteViewPrompts = {
  front: '正面视图：镜头严格位于商品正前方，左右对称，完整展示正面门襟、口袋、Logo 与正面结构。',
  side: '左侧视图：将同一商品向左水平旋转 90 度，展示左侧完整轮廓、厚度、袖型或袖窿、衣长和侧缝，不得混入正面或背面。画面必须是无人、无人台、无人体痕迹的纯商品静物图。',
  left: '左侧视图：将同一商品向左水平旋转 90 度，完整展示左侧轮廓、厚度、袖型或袖窿、衣长和侧缝，不得混入正面或背面。画面必须是无人、无人台、无人体痕迹的纯商品静物图。',
  right: '右侧视图：将同一商品向右水平旋转 90 度，完整展示右侧轮廓、厚度、袖型或袖窿、衣长和侧缝；不得把左侧图直接镜像成右侧，Logo、口袋和细节方向必须符合真实商品。画面必须是无人、无人台、无人体痕迹的纯商品静物图。',
  back: '背面视图：把同一件商品水平旋转 180 度，镜头严格位于正后方，只展示真实后背。完整展示后背版型、后背绗线、帽子与后领连接、侧缝和下摆；左右袖口自然朝向后方。正面拉链、正面门襟、正面口袋、正面胸标和正面装饰在后背必须完全不可见，绝对禁止生成“背面身体但仍保留正面拉链或口袋”的伪背面。仅当参考图明确存在帽子时才展示帽子背部，无帽款必须保持完整领型且绝对不得生成帽子。画面必须是无人、无人台、无人体痕迹的纯商品静物图。',
};
const whiteReferenceIsolationRule = '参考图的用途仅限识别商品本身。先在内部完成“商品与场景分离”，只提取并重建目标服装的颜色、轮廓、版型、领型或帽型、绗线、拉链、口袋、Logo 和面料。必须完全忽略并删除商品之外的全部像素与语义信息，包括人物、头发、皮肤、裤装、鞋、包袋、饰品、天空、山体、建筑、墙面、地面、家具、摄影棚和原场景光影。禁止复制、模糊、延展、镜像或重绘参考图背景。';
const whiteBackgroundIntegrityRule = '背景为纯白色。';
const faceIdentityRealismRule = '方案 E 人物真实感硬锁定：把原始人物身份参考当作只读身份底片，任务是保持同一个真人的换装或构图编辑，不是重新设计、重画或美化一张脸。面部与头发必须直接继承身份参考的原有比例、自然不对称、眼睛大小与神态、肤色、发色和真实年龄感；保持参考图克制的饱和度、低微对比、柔和相机细节与未经精修的活人质感。禁止放大或提亮眼睛、改变虹膜颜色、磨皮、补妆、提高面部或头发饱和度、增加锐度、增强发丝与皮肤细节、修正不对称、改变表情或生成精致 CGI 人脸。商品图、穿搭图、姿势图、模板图和连续性图都不得覆盖原始身份参考中的脸。';
const bodyProportionPreservationRule = '方案 E 身体骨架与比例硬锁定：把原始人物身份参考中的身体骨架和轮廓视为只读人体底片，换装只能把衣服覆盖到该身体上，绝对不得为了适配衣服、姿势或画幅重新塑造人体。逐项保持原有头身比、头部大小、颈部长度、肩宽与肩斜、胸廓和腰胯宽度、躯干长度、手臂长度、肘腕位置、腿身比、裆线、膝盖与脚踝高度、手掌和脚部大小；羽绒服只允许在骨架外增加与商品参考一致的填充厚度，不得把肩膀、躯干、四肢或头部一起放大缩小。禁止大头短身、成人九头身、异常长腿或短腿、短躯干、窄肩细腰、手脚过大过小、关节错位、左右肢体长度不一。姿势参考只能提供关节角度和朝向，不能复制另一个人的骨段长度或身材比例；连续性图只能锁定穿搭和摄影棚，不能覆盖原始身份参考的身体比例。全身镜头使用接近原始身份参考的自然目录摄影透视，保持相机水平、机位约在躯干中部，禁止广角、俯拍、仰拍和透视拉伸。';
const detailFocusRules = {
  template: '严格复用模板中的核心动作和版式：一只手从源服装真实口袋开口伸入并将内衬自然拉出、翻到口袋外侧，让内衬材质清楚可见；服装、口袋和手位于画面左侧约 55% 至 65%，画面右侧约 35% 至 45% 保持干净连续的背景留白。口袋形状仍完全以源服装为准。',
  pocket: '重点展示源服装真实口袋和被手拉出的口袋内衬。必须保持口袋类型、形状、开口方向、尺寸比例、位置、袋唇或袋盖、拉链、包边、缝线及其与绗线的关系；内衬必须从该真实开口自然翻出，不能变成独立布片、外贴口袋或第二个口袋。',
  zipper: '重点展示源服装真实门襟与拉链，保持门襟宽度、拉链牙、拉头、挡风片、压线和周边分割结构准确。',
  cuff: '重点展示源服装真实袖口，保持袖口形状、松紧或罗纹结构、拼接、包边、缝线和袖身连接关系准确。',
  'hood-collar': '重点展示源服装真实帽子或领口。无帽款不得新增帽子；保持帽领形状、连接方式、门襟关系、绗线和抽绳辅料准确。',
  fabric: '重点展示指定布料材质在源服装真实绗线和分割结构上的细节，保留织物组织、光泽、厚薄、纹理尺度和自然受力褶皱。',
};
const tryonFitRules = {
  relaxed: '通过选择更合适的模特尺码呈现自然宽松感，衣服与身体之间保留活动量；不得扩大衣服纸样、肩宽、充绒体积或下摆宽度。',
  regular: '通过模特尺码匹配呈现标准合体效果，真实展示参考图中的肩线、胸围、袖长和下摆；不得重构衣服纸样。',
  slim: '通过选择更贴合的模特尺码呈现修身穿着感；不得收窄衣服本身、改变侧缝、压扁填充或修改参考图版型。',
};
const tryonLengthRules = {
  short: '短款衣长呈现，应在腰线至胯部上方自然收束，完整展示下摆。',
  regular: '常规衣长呈现，应自然覆盖腰胯区域，保持商品原始下摆结构。',
  'mid-long': '中长款衣长呈现，应自然落在臀部至大腿中上段，完整展示侧缝、下摆与纵向比例。',
  long: '长款衣长呈现，应完整展示纵向轮廓和下摆位置，不得裁切或缩短。',
};
const tryonExpressionRules = {
  calm: '神态沉稳放松，眼神自然专注，避免僵硬、夸张或成人化表情。',
  'soft-smile': '保持轻微、克制的闭口微笑，亲和但不夸张，符合专业儿童服装目录拍摄。',
  confident: '保持自信中性的模特神态，面部自然、目光稳定，不做夸张表演。',
  cheerful: '呈现自然开心的露齿笑，眼神明亮、面颊放松，真实有感染力；保持专业童装模特质感，禁止夸张大笑、鬼脸或成人化妆感。',
  'bright-curious': '呈现明亮好奇的神态，双眼有神，可轻微抬眉或自然轻歪头；活泼但不过度表演，不改变既定姿势和服装展示角度。',
  'playful-confident': '呈现俏皮、自信的轻笑和灵动眼神，带一点儿童特有的小得意；面部肌肉自然，禁止眨眼、吐舌、鬼脸或遮挡服装。',
  energetic: '呈现精神饱满、元气自然的开心神态，眼神与嘴角都有活力；保持真实儿童年龄感和商业服装大片的专业度，不改变姿势资产。',
};
const tryonLightingRules = {
  'natural-balanced': '模拟高显色的大面积北向窗光：主光从镜头前侧约 45 度柔和照射，使用自然填充光控制明暗比，白平衡保持 5200–5600K。肤色、发色与商品颜色必须准确，浅色商品保留高光层次，深色商品保留暗部纹理；背景保持干净标准白，脚下只留极轻的真实接触影。禁止偏黄、偏绿、偏蓝、局部过曝、死黑暗部、硬边阴影、光斑和暗角；整套图的光位、亮度、色温、曝光与阴影完全一致。',
  'warm-soft': '模拟冬日下午的大面积柔和自然窗光，主光从镜头前侧约 45 度进入，白平衡控制在 4800–5200K，只保留轻微暖感。肤色健康自然，商品原色准确，羽绒填充和面料纹理清晰，背景维持标准白；禁止发黄、橙色污染、过曝高光、重黑阴影和明显光斑，整套图保持同一光位、色温与曝光。',
  'neutral-soft': '使用 5200–5500K 高显色中性目录柔光，正侧主光与柔和补光比例稳定，白平衡准确，白色无缝背景保持干净。控制浅色商品高光并保留深色商品暗部层次，禁止灰雾、偏色、过曝和硬阴影；整套图光线完全一致。',
  softbox: '使用高显色双柔光棚拍：大面积主光柔和塑形，低强度补光均匀提亮暗部，仅保留克制的轮廓分离和接触影。肤色真实，商品颜色、蓬松度、绗线和面料纹理清晰；禁止扁平无层次、塑料高光或硬阴影，整套参数保持一致。',
  contour: '使用柔和定向主光与克制轮廓光，背景仍为同一标准白色无缝棚景，清晰呈现侧面厚度、肩线与下摆。轮廓光不得染色、溢出或形成硬边，面部与商品正面仍需曝光准确；整套图保持同一光位、色温、曝光与阴影。',
  'high-key': '使用明亮高键棚拍光，背景干净，阴影轻微且可控，确保商品颜色、面料和版型准确可读。',
};
const tryonStylingRules = {
  'tonal-clean': '内搭、下装、袜鞋采用与商品协调的顺色关系，层次克制，配饰少而精，商品始终是视觉中心。',
  'neutral-catalog': '使用米白、浅灰、藏蓝或低饱和中性色完成干净目录搭配，不使用大图案、强对比 Logo 或抢眼配饰。',
  'sport-minimal': '使用简洁运动内搭与利落下装，鞋袜颜色协调，不增加复杂道具或夸张街头元素。',
};
const garmentStructureRules = {
  reference: '商品结构按参考图严格保持。先识别连帽、无帽高立领、马甲或其他结构，确认后整套任务不得再改变；高立领绝不推断为帽子。',
  hooded: '商品已明确锁定为连帽款。必须保留真实帽子、连接方式、体积、帽口和绗线；除指定戴帽镜头外帽子自然放下，不得删除或改成普通领口。',
  hoodless: '商品已明确锁定为无帽款。高立领或围领不是帽子，领口后方与上方保持空白，绝对禁止新增兜帽、帽腔、帽绳或额外布片。',
  vest: '商品已明确锁定为马甲或无袖款。必须保留真实袖窿、肩部宽度和侧缝结构，绝对禁止新增袖子或把马甲改成长袖外套。',
};
const garmentVolumeRules = {
  light: '在保留真实羽绒填充和所有绗线分区的前提下，呈现轻薄、利落的低蓬状态；各填充块仍应均匀有型，禁止压扁、抽空、塌陷、贴身或产生真空袋质感。不得改变版型、纸样、衣长、肩宽、袖型和下摆宽度。',
  reference: '整体蓬松度严格按商品参考图还原，各绗线填充块厚度、空气感和边缘轮廓保持一致；不压扁填充，也不额外增加充绒体积。',
  balanced: '在不改变商品纸样和分区结构的前提下，让各绗线填充块均匀、自然、略微饱满，胸背大面平整有型，侧面厚度真实；不得扩大肩宽、衣长、袖型或下摆轮廓。',
  plumper: '在不改变版型、衣长、肩宽、袖型、下摆宽度、绗线数量和分区体积关系的前提下，让羽绒填充明显但克制地更饱满、更有空气感；每个填充块必须均匀，禁止鼓成充气服、球状、面包块或过度厚重。',
};
const garmentSurfaceWrinkleRule = '表面褶皱硬约束：褶皱必须符合真实穿着与结构受力，只允许出现在肘部弯折、腋下、肩臂连接、腰胯活动区、拉链门襟转折、侧缝、下摆收口或绗线填充之间，并且保持自然、轻微、方向合理。胸前大面、后背大面、主要绗线块、口袋周围和无受力区域必须平整饱满。绝对禁止随机密集皱纹、横向乱褶、塌陷折痕、揉皱感、塑料袋褶皱、全身均匀皱纹或不符合重力方向的纹路。';
const whiteSubjectScaleRules = {
  70: '商品主体高度约占画面 70%，四周保留至少 15% 安全留白，适合蓬松或体积较大的款式。',
  74: '商品主体高度约占画面 74%，四周保留至少 12% 安全留白。',
  78: '商品主体高度约占画面 78%，仍须保证最高点、袖口或袖窿、侧缝与下摆完整且四周不贴边。',
};
const tryonZipperRules = {
  preserve: '严格保持商品参考图中的拉链开合状态、拉头位置、门襟覆盖方式和拉链牙结构，不得自行拉上或敞开。',
  closed: '商品原本有拉链时，将原有拉链完整拉至领口或参考图允许的最高位置；只允许改变拉头位置和门襟开合，不得改变拉链结构、版型、领型或新增部件。商品原本没有拉链时保持原结构，绝对不得新增拉链。',
  open: '最高优先级编辑指令：商品原本有拉链时，必须把拉头移动到最底端，拉链从领口到下摆完全解开，左右门襟明显、自然地分离，拉链牙不得咬合，模特内搭应从敞开的前襟区域清楚可见。原图中的闭合状态仅用于识别拉链结构，不得复制到结果图。只允许改变开合状态，不得删除拉链、改变版型或虚构夸张内里。商品原本没有拉链时保持原结构，绝对不得新增拉链。输出前检查：只要拉头不在底端、门襟仍闭合或拉链牙仍咬合，都必须重新生成。',
};
const tryonSettingLabels = {
  fit: { relaxed: '宽松', regular: '标准合体', slim: '修身' },
  length: { short: '短款', regular: '常规款', 'mid-long': '中长款', long: '长款' },
  zipper: { preserve: '保持原图状态', closed: '拉链拉上', open: '拉链完全敞开' },
  expression: {
    calm: '沉稳自然',
    'soft-smile': '轻微微笑',
    confident: '自信中性',
    cheerful: '开心露齿笑',
    'bright-curious': '明亮好奇',
    'playful-confident': '俏皮自信',
    energetic: '元气活力',
  },
  lighting: { 'natural-balanced': '中性自然日光（推荐）', 'warm-soft': '柔暖自然日光', 'neutral-soft': '中性目录柔光', softbox: '标准双柔光', contour: '轮廓展示柔光', 'high-key': '明亮高键棚拍' },
  styling: { 'tonal-clean': '顺色简洁', 'neutral-catalog': '中性色目录', 'sport-minimal': '轻运动简洁' },
  structure: { reference: '按参考图保持', hooded: '连帽款', hoodless: '无帽款', vest: '马甲或无袖款' },
  volume: { light: '轻薄低蓬', reference: '按原图还原（推荐）', balanced: '自然饱满', plumper: '适度高蓬' },
};
const tryonSettingsBlockStart = '【运营设置覆盖】';
const tryonSettingsBlockEnd = '【运营设置结束】';
const rateBuckets = new Map();
const uploadCache = new Map();
const kieCreateRequestCache = new Map();
const kieCreateRequestCacheTtlMs = 30 * 60 * 1000;
const kieCreateRequestCacheMax = 500;

const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

function sendJson(response, statusCode, body) {
  response.writeHead(statusCode, jsonHeaders);
  response.end(JSON.stringify(body));
}

function httpError(message, statusCode = 400) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function clientIp(request) {
  if (trustProxy && request.headers['x-forwarded-for']) {
    return String(request.headers['x-forwarded-for']).split(',')[0].trim();
  }
  return String(request.socket.remoteAddress || 'unknown');
}

function rateLimit(request, response) {
  const key = clientIp(request);
  const now = Date.now();
  const bucket = rateBuckets.get(key) || { startedAt: now, count: 0 };
  if (now - bucket.startedAt > 60 * 60 * 1000) {
    bucket.startedAt = now;
    bucket.count = 0;
  }
  bucket.count += 1;
  rateBuckets.set(key, bucket);
  if (bucket.count <= 30) return false;
  sendJson(response, 429, { ok: false, message: '生成请求过于频繁，请稍后再试。' });
  return true;
}

async function readJson(request) {
  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    size += chunk.length;
    if (size > maxBodyBytes) throw httpError('请求体超过 80MB 限制', 413);
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw httpError('请求体不是有效的 JSON');
  }
}

function sanitizeFileName(name, fallback = 'source.png') {
  const cleaned = String(name || fallback).replace(/[^a-zA-Z0-9._-]+/g, '-').replace(/^-+|-+$/g, '');
  return `${Date.now()}-${cleaned || fallback}`.slice(-120);
}

function sanitizeWhiteGenerationPrompt(prompt = '') {
  return String(prompt)
    .replace(/[^。！？\n]*(?:接触阴影|底部阴影|柔和阴影|自然阴影|商品阴影|落地阴影|悬浮阴影|投影)[^。！？\n]*[。！？]?/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function tryonRule(rules, requested, fallback) {
  return rules[String(requested || '')] || rules[fallback];
}

function tryonSettingLabel(group, requested, fallback) {
  const labels = tryonSettingLabels[group] || {};
  return labels[String(requested || '')] || labels[fallback] || String(requested || fallback || '');
}

function lockedTryonZipperState(shotSet, requested = 'preserve') {
  if (shotSet === 'closed') return 'closed';
  if (shotSet === 'open' || shotSet === 'open-half') return 'open';
  return ['preserve', 'closed', 'open'].includes(String(requested || '')) ? String(requested) : 'preserve';
}

function sanitizeTryonZipperDirectives(prompt = '') {
  return String(prompt || '')
    .replace(/[^。！？\n]*(?:拉链[^。！？\n]{0,100}(?:敞开|拉开|打开|解开|闭合|拉合|拉上|拉至|拉到|开合状态|拉头[^。！？\n]{0,30}(?:底端|领口|胸腹))|(?:左右)?门襟[^。！？\n]{0,100}(?:分离|分开|贴合|闭合|敞开)|内搭[^。！？\n]{0,60}(?:可见|清楚可见|不得露出|不露出))[^。！？\n]*[。！？]?/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/[ \t]{2,}/g, ' ')
    .trim();
}

function applyTryonSettingsToPrompt(prompt, body) {
  const basePrompt = sanitizeTryonZipperDirectives(String(prompt || '')
    .replace(/【运营设置覆盖】[\s\S]*?【运营设置结束】/g, '')
    .split(/\r?\n/)
    .filter(line => !/(?:上身版型|衣长呈现|拉链状态|神态与表情|棚拍灯光|搭配策略|商品结构|蓬松度|表面褶皱|一致性锁定)\s*=/.test(line))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim());
  const settingsBlock = [
    tryonSettingsBlockStart,
    '以下字段已直接替换模板中的旧值。模板或自定义内容中与这些字段冲突的描述全部失效，只能执行这里的当前值。',
    `上身版型 = ${tryonSettingLabel('fit', body.tryonFit, 'regular')}：${tryonRule(tryonFitRules, body.tryonFit, 'regular')}`,
    `衣长呈现 = ${tryonSettingLabel('length', body.tryonLength, 'regular')}：${tryonRule(tryonLengthRules, body.tryonLength, 'regular')}`,
    `拉链状态 = ${tryonSettingLabel('zipper', body.tryonZipper, 'preserve')}：${tryonRule(tryonZipperRules, body.tryonZipper, 'preserve')}`,
    `神态与表情 = ${tryonSettingLabel('expression', body.tryonExpression, 'calm')}：${tryonRule(tryonExpressionRules, body.tryonExpression, 'calm')}`,
    `棚拍灯光 = ${tryonSettingLabel('lighting', body.tryonLighting, 'natural-balanced')}：${tryonRule(tryonLightingRules, body.tryonLighting, 'natural-balanced')}`,
    `搭配策略 = ${tryonSettingLabel('styling', body.tryonStyling, 'tonal-clean')}：${tryonRule(tryonStylingRules, body.tryonStyling, 'tonal-clean')}`,
    `商品结构 = ${tryonSettingLabel('structure', body.garmentStructure || body.hoodType, 'reference')}：${tryonRule(garmentStructureRules, body.garmentStructure || body.hoodType, 'reference')}`,
    `蓬松度 = ${tryonSettingLabel('volume', body.garmentVolume, 'reference')}：${tryonRule(garmentVolumeRules, body.garmentVolume, 'reference')}`,
    `表面褶皱 = ${garmentSurfaceWrinkleRule}`,
    '一致性锁定 = 首张是唯一人物、穿搭、商品与摄影棚基准；后续必须继承同一脸部、发型、身形、内搭、下装、袜鞋、配饰、商品、背景、地面、灯光、色温与阴影，只允许改变当前镜头规定的视角、动作、景别和拉链状态。',
    tryonSettingsBlockEnd,
  ].join('\n');
  return [basePrompt, settingsBlock].filter(Boolean).join('\n\n').trim();
}

function validateDataUrl(dataUrl) {
  const match = /^data:(image\/(?:jpeg|png|webp));base64,([a-zA-Z0-9+/=\r\n]+)$/.exec(String(dataUrl || ''));
  if (!match || !allowedImageTypes.has(match[1])) throw httpError('只支持 JPG、PNG、WEBP 图片');
  const byteLength = Buffer.from(match[2], 'base64').length;
  if (!byteLength || byteLength > maxUploadBytes) throw httpError('单张图片必须小于 8MB');
  return { mimeType: match[1], byteLength };
}

function validateRemoteImageUrl(value) {
  let url;
  try {
    url = new URL(String(value || ''));
  } catch {
    throw httpError('中间底稿图片地址无效');
  }
  if (url.protocol !== 'https:' || url.username || url.password || !url.hostname) {
    throw httpError('中间底稿只允许使用无凭据的 HTTPS 图片地址');
  }
  if (url.href.length > 4096) throw httpError('中间底稿图片地址过长');
  return url.href;
}

async function kieRequest(url, options = {}) {
  if (!kieApiKey) {
    const error = new Error('KIE_API_KEY 未配置');
    error.statusCode = 503;
    throw error;
  }
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Authorization: `Bearer ${kieApiKey}`,
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
      signal: AbortSignal.timeout(kieRequestTimeoutMs),
    });
  } catch (error) {
    if (error?.name === 'TimeoutError' || error?.name === 'AbortError') {
      throw httpError(`Kie.ai 上游请求超时（已等待 ${Math.round(kieRequestTimeoutMs / 1000)} 秒）。源图与任务配置已保留，请重试当前套组。`, 504);
    }
    throw error;
  }
  const text = await response.text();
  let payload;
  try {
    payload = text ? JSON.parse(text) : {};
  } catch {
    payload = { message: text || `Kie.ai 返回 HTTP ${response.status}` };
  }
  if (!response.ok || payload?.success === false || (payload?.code && Number(payload.code) >= 400)) {
    const error = new Error(payload?.msg || payload?.message || `Kie.ai 返回 HTTP ${response.status}`);
    error.statusCode = response.status || 502;
    error.details = payload;
    throw error;
  }
  return payload;
}

async function uploadImage(image, index) {
  validateDataUrl(image.dataUrl);
  const cacheKey = createHash('sha256').update(image.dataUrl).digest('hex');
  const cachedUpload = uploadCache.get(cacheKey);
  if (cachedUpload?.url && cachedUpload.expiresAt > Date.now()) {
    return { url: cachedUpload.url, role: image.role || 'product' };
  }
  if (cachedUpload) uploadCache.delete(cacheKey);
  const sanitizedName = sanitizeFileName(image.fileName, `source-${index + 1}.png`);
  const extension = path.extname(sanitizedName) || '.png';
  const baseName = path.basename(sanitizedName, extension) || `source-${index + 1}`;
  const uniqueFileName = `${baseName}-${cacheKey.slice(0, 12)}${extension.toLowerCase()}`;
  const payload = await kieRequest('https://kieai.redpandaai.co/api/file-base64-upload', {
    method: 'POST',
    body: JSON.stringify({
      base64Data: image.dataUrl,
      uploadPath: 'bj-studio/sources',
      fileName: uniqueFileName,
    }),
  });
  const url = payload?.data?.downloadUrl || payload?.data?.fileUrl;
  if (!url) throw new Error('Kie.ai 文件上传成功但未返回可用 URL');
  uploadCache.set(cacheKey, { url, expiresAt: Date.now() + uploadCacheTtlMs });
  if (uploadCache.size > 200) uploadCache.delete(uploadCache.keys().next().value);
  return { url, role: image.role || 'product' };
}

async function resolveImageInput(image, index) {
  const referenceView = ['front', 'left', 'right', 'back', 'detail', 'unknown'].includes(String(image?.referenceView || ''))
    ? String(image.referenceView)
    : 'unknown';
  if (image?.url) {
    return {
      url: validateRemoteImageUrl(image.url),
      role: image.role || 'product',
      referenceView,
    };
  }
  const uploaded = await uploadImage(image, index);
  return { ...uploaded, referenceView };
}

function buildPrompt(mode, body, uploaded) {
  const productName = String(body.productName || body.sku || '商品').trim();
  const productCount = uploaded.filter(item => item.role === 'product').length;
  const customPromptLimit = mode === 'product-detail-image' ? 16_000 : 5_000;
  const rawCustomPrompt = String(body.prompt || '').trim();
  if (rawCustomPrompt.length > customPromptLimit) throw httpError(`提示词长度不能超过 ${customPromptLimit} 个字符`, 400);
  const customPrompt = rawCustomPrompt;
  if (mode === 'product-detail-image') {
    const indexesForRole = role => uploaded.flatMap((item, index) => item.role === role ? [index + 1] : []);
    const productIndexes = indexesForRole('product');
    const detailIndexes = indexesForRole('detail');
    const moduleLabel = String(body.productDetailImageModuleLabel || '产品细节图').trim().slice(0, 120);
    const moduleOrder = Math.max(1, Number(body.productDetailImageModuleOrder || 1));
    const isWaterRepellentModule = ['water-repellent', 'waterproof-fabric'].includes(String(body.productDetailImageModuleId || ''));
    const hasFirstPageQualityRules = [
      '【MATERIAL LOCK｜',
      '【VOLUME TARGET｜',
      '【WRINKLE TARGET｜',
      '【构图高级大气｜'
    ].every(rule => customPrompt.includes(rule));
    const firstPageQualityRules = hasFirstPageQualityRules
      ? ['【第 1 页终版质感规则确认】前文已包含完整的材质等同原图、自然偏饱满、大面至少 85% 平顺、每面片仅 0–2 条浅微褶、柔和层次光和高级构图规则；逐项严格执行，不弱化、不覆盖、不重复改写。']
      : [
          '【《平铺静物拍摄参考》第 1 页｜使用边界】第 1 页只规定摄影品质，不提供商品颜色、面料、纹理、绗线或辅料。绝对禁止把示例的米黄/奶油色调、暖色滤镜、面料外观或结构迁移到当前商品；唯一参考图始终是颜色和材质的唯一依据。',
          '【MATERIAL LOCK｜逐区域材质必须等同原图】当前唯一参考图中每个可见区域都是自身材质的唯一样本。分别保持主面料、拼接面料、内里、罗纹、织带、Logo/胶章、缝线以及金属或树脂五金各自的表面尺度、厚薄、软硬、颗粒度、哑光或光泽和反射；只要求同一连续面片内部一致，不得把主面料质感覆盖到不同材质辅料。只允许准确对焦和微弱局部反差，不得重绘、替换、想象或风格化材质。禁止纹理尺度失真、无依据材质替换、起毛、颗粒噪点、灰雾、油亮、橡胶感、过锐、糊面、重复贴图和同一面片内材质跳变。',
          '【VOLUME TARGET｜自然偏饱满】不改变版型、裁片、绗线和真实填充关系，只把平铺造成的轻微压扁恢复到自然偏饱满：主要填充面片均匀撑开，中部为宽阔柔和连续的微鼓曲面；绗线附近只做窄而浅的收束，面片体积连续，帽领柔软支撑。禁止扁、塌、空、瘪、真空袋感，也禁止气囊感、面包块、球状鼓包、局部过充和外轮廓改变。',
          '【WRINKLE TARGET｜大面近乎平整】褶皱极少、极浅、低对比。胸前、肩部、帽领正面和主要填充面片至少 85% 可见面积平顺干净，每个主要面片只允许 0–2 条很短很浅的微褶，且只在缝线交汇、拉链门襟、折叠转折或边缘受力处。必须抚平纵向长褶、放射皱、波浪皱、揉搓皱、纸团皱、硬折痕、随机凹槽；不得新增皱纹，也不得磨掉结构缝线或真实微纹理。',
          '【整体有型】轮廓、结构线、门襟、帽领、袖口、口袋和下摆保持原有支撑与比例。拉链门襟平直不僵硬，帽领饱满立体但保持原图开口和曲率；只做轻柔整理、抚平和均匀铺展，不得拉长、收窄、加宽、对称化、加厚、移动结构或重做版型。',
          '【光感有层次但不制造皱纹】使用中性柔和、显色准确的大面积漫射棚拍光，以宽而缓慢的明暗渐变表现饱满曲面；只允许很弱单方向侧光，不得用窄条高光或深阴影刻画虚假褶皱。高光宽柔低强度，暗部浅透明，桌面中性白。禁止暖黄或冷青滤镜、综合色调重映射、强 HDR、硬闪光、多方向高光、局部灼亮和厚重阴影。',
          '【构图高级大气｜细节视觉表达】相机固定在纯白色哑光桌面正上方 90° 垂直俯视；目标细节是唯一视觉中心，构图克制、稳定、有呼吸感，四周干净，只保留很轻的真实接触阴影。“展现卖点”仅指让指定真实细节清楚可读，不生成文案；创意仅允许体现在裁切、摆放和光线层次，不允许改变商品。'
        ];
    const hasCommercialFinishRules = [
      'COMMERCIAL FINISH',
      '洁净修图',
      '无杂物白桌',
      '光学与生成瑕疵归零',
      '构图终审',
      '失败处理'
    ].every(rule => customPrompt.includes(rule));
    const commercialFinishRules = hasCommercialFinishRules
      ? ['【可商用成片规则确认】前文已包含完整的无杂物白桌、逐像素洁净修图、光学与 AI 瑕疵归零、构图终审和证据不足不生成规则；全部严格执行。']
      : [
          '【COMMERCIAL FINISH｜可商用成片】结果必须达到品牌电商详情页可直接交付标准：目标明确、构图完整平衡、材质可信、颜色准确、结构无误；100% 放大仍无明显生成瑕疵、抠图痕迹或技术缺陷，不得用景深、阴影、裁切或低清晰度掩盖错误。',
          '【洁净修图】只允许清理不属于商品结构的灰尘、毛屑、头发丝、污点、指纹、孤立线头、传感器斑点、压缩噪点和非结构性细碎乱褶。边缘连续自然，无白边、黑边、锯齿、毛边、光晕、抠图缺口、背景溢色或半透明污染；不得抹除真实缝线、织纹、压印或改变设计。',
          '【无杂物白桌】背景只能是连续、中性、洁净的纯白哑光桌面，不得出现桌边、墙地交界、木纹、布纹、污渍、接缝、夹子、别针、胶带、尺子、手套、衣架、标签卡、包装、摄影器材、植物或任何陪衬道具。只保留极轻、贴底且方向一致的接触阴影。',
          '【光学与生成瑕疵归零】主目标准确对焦且不过锐；禁止虚焦、运动模糊、双影、重影、色散、莫尔纹、条带、噪点、JPEG 方块、涂抹感、重复纹理、局部低清、过曝、死黑、边缘融化、几何扭曲、部件复制、断裂、粘连、穿模和 AI 伪影。',
          '【构图终审】目标细节完整、大小合适、方向稳定且为唯一视觉焦点；关键轮廓、开口、起止点、连接点、Logo 或五金不得意外裁断。禁止主体贴边、重心偏斜、画面过空、无关衣片抢镜或放大到失去结构上下文。',
          '【失败处理】源图不足以同时保证商品事实与商用品质时，缩小到有充分依据的真实可见区域；仍无法保证则不生成该细节，不得猜测、重画、复制、模糊或遮挡错误。'
        ];
    return [
      `【参考图编辑任务】对“${productName}”参考图中的同一件商品做受控图像编辑，输出细节套组第 ${moduleOrder} 张“${moduleLabel}”。不是从零生成，不重新设计，不生成相似款。${isWaterRepellentModule ? '提交此模块即表示用户已在界面逐图确认该商品真实具备防泼水属性；仅允许以少量静止水珠做摄影演示，不得生成检测结论。' : ''}`,
      `【唯一输入】第 ${productIndexes.join('、')} 张商品参考图是唯一编辑底图和唯一商品事实。${detailIndexes.length ? `忽略第 ${detailIndexes.join('、')} 张补充参考；` : ''}一张原图只对应一个任务。`,
      customPrompt ? `【运营与展示要求】${customPrompt}` : '【运营与展示要求】生成一张专业、写实、高级的电商俯视平铺静物产品细节摄影。',
      '【系统最高优先级｜颜色锁定】商品主色、辅色、综合色相、明度、饱和度、色块边界，以及 Logo、拉链、拉头、扣件、抽绳和缝线的颜色必须与唯一参考图一致。不得改色、漂白、增艳、降饱和、偏暖、偏冷或因背景白平衡而改变商品原色。',
      '【系统最高优先级｜版型结构锁定】保持参考图可见的外轮廓、长宽比例、面片形状、部件大小与位置、左右关系、帽领、袖型、门襟、口袋、下摆、蓬松厚度、绗线数量/方向/间距/起止点、缝线、五金款式与数量、Logo 内容/比例/位置和开合状态。禁止拉长、缩短、收窄、加宽、对称化、重新充绒、移动部件、重排绗线、替换五金或重画 Logo。',
      `【系统唯一允许修改】只允许目标区域裁切与摆正、必要且克制的透视校正、移除人物和原背景、换成连续纯白哑光桌面、优化中性层次光、清理灰尘污点及不影响结构的细碎乱褶${isWaterRepellentModule ? '；基于本次逐图确认，允许在原面料表面添加少量静止演示水珠，不得改变面料或结构' : ''}。美化只作用于拍摄呈现，不作用于商品设计。`,
      '【不可见区域】不得展开、补齐、推断或重画被人物、手臂、头发、其他衣片遮挡或被画面裁掉的部分。若完成平铺需要发明新结构，必须缩小编辑范围，改用更近的局部裁切，只保留有原图依据的可见结构。',
      ...firstPageQualityRules,
      ...commercialFinishRules,
      '【纯商品输出】完全去除人物、模特、手、皮肤、脸、头发、身体、裤装、鞋、饰品、衣架、假人、道具和原场景。只输出一张完整写实图片，不拼图、不分屏；禁止新增商品之外的排版文字、卖点、功能说明、价格、促销、角标、边框或水印。商品本体原有的 Logo、织标、压印和数字标识必须原样保留。',
      '【FINAL COMPARE】按顺序验收：1 商品主色/辅色零偏移；2 外轮廓、比例和结构不变；3 各区域材质类别、纹理尺度、颗粒度和光泽分别等同原图；4 主要填充面片均匀自然偏饱满，无扁塌也无气囊鼓包；5 胸前、肩部、帽领正面和主要面片至少 85% 平顺，每面片仅 0–2 条短浅微褶；6 本项景别、主体占比、连接关系和关键边缘完整；7 无人物、杂物、灰尘、污点、商品外新增文字、抠图边、重影、穿模、重复部件、技术噪点或 AI 伪影，商品原有 Logo/压印完整；8 高光宽柔、暗部浅透明。任一项失败先修正；证据不足则不生成。',
    ].filter(Boolean).join('\n');
  }
  if (mode === 'product-detail') {
    const indexesForRole = role => uploaded.flatMap((item, index) => item.role === role ? [index + 1] : []);
    const productIndexes = indexesForRole('product');
    const lookIndexes = indexesForRole('look');
    const detailIndexes = indexesForRole('detail');
    const dataIndexes = indexesForRole('data');
    const layoutIndex = indexesForRole('layout')[0] || 0;
    const moduleLabel = String(body.productDetailModuleLabel || '详情页视觉模块').trim().slice(0, 120);
    const moduleOrder = Math.max(1, Number(body.productDetailModuleOrder || 1));
    const sellingPoints = String(body.productDetailSellingPoints || '').trim().slice(0, 1200);
    const productFacts = String(body.productDetailFacts || '').trim().slice(0, 2400);
    const sizeNotes = String(body.productDetailSizeNotes || '').trim().slice(0, 1800);
    return [
      `为“${productName}”制作雪中飞 KIDS 羽绒服淘系产品详情页的第 ${moduleOrder} 个独立模块“${moduleLabel}”。`,
      customPrompt || '生成一张专业、清晰、可直接进入详情页编排的 3:4 纵向电商视觉模块。',
      `第 ${productIndexes.join('、')} 张商品图是本款商品颜色、版型、衣长、帽领、门襟、拉链、口袋、绗线、Logo、辅料、面料和蓬松度的最高事实依据。必须保持同一款商品，不得串款、改色、改变版型或新增结构。`,
      `第 ${lookIndexes.join('、')} 张模特上身图只负责人物身份、脸部、发型、整套穿搭、鞋履、姿势、上身比例、背景和灯光。不得让它们覆盖商品图确认的商品结构，也不得更换模特、内搭、下装、鞋或摄影棚。`,
      `第 ${detailIndexes.join('、')} 张工艺细节图只负责该款真实存在的拉链、门襟、袖口、口袋、帽领、内衬、面料、绗线和缝制工艺。不得把局部细节误扩展为整件商品结构。`,
      `第 ${dataIndexes.join('、')} 张参数与尺码资料是所有中文文案、货号、百分比、克重、厘米、尺码、温度、检测结论、认证、科技名称与功能结论的最高事实依据。只允许使用清晰可辨且由运营确认的内容；看不清、未出现或互相冲突的字段必须留空，禁止猜测、补全或伪造。`,
      layoutIndex
        ? `第 ${layoutIndex} 张版式参考只负责字体层级、配色节奏、留白、页边距和图文关系。必须忽略其中的商品、人物、参数、卖点、Logo、价格、促销和水印。`
        : '未提供独立版式参考时，采用统一的浅色大留白、清晰中文层级和轻盈冬季运动感，不复制其他品牌的商品或数据。',
      sellingPoints ? `运营确认卖点：${sellingPoints}` : '未提供运营确认卖点时，不得自行生成新的功能性卖点。',
      productFacts ? `运营确认产品事实：${productFacts}` : '产品事实只从参数资料图读取；无法确认的字段保持空白。',
      sizeNotes ? `运营确认尺码与试穿信息：${sizeNotes}` : '尺码与试穿数据只从参数资料图读取；不得虚构模特身高、体重、尺码或推荐范围。',
      '系列一致性硬锁定：本详情页各模块必须保持同一件商品、同一主色、同一字体风格、同一圆角规则、同一页边距和同一背景系统。使用模特时必须保持同一人物、同一脸部、同一发型、同一整套穿搭、同一背景和同一灯光。',
      faceIdentityRealismRule,
      bodyProportionPreservationRule,
      '输出只允许是一张完整的 3:4 纵向详情页模块图。不得拼接其他模块，不得输出整页长图，不得出现价格、优惠券、销量、平台角标、乱码、错别字、伪造认证、未经授权的 Logo 或水印。',
      '输出前逐项自检：商品不得变化，模特和穿搭不得变化，工艺必须来自真实细节，所有文字数值必须来自运营资料，版式参考不得污染商品事实。任一项不符合时先修正再输出。',
    ].filter(Boolean).join(' ');
  }
  if (mode === 'detail-workflow') {
    const garmentIndex = uploaded.findIndex(item => item.role === 'garment') + 1;
    const materialIndex = uploaded.findIndex(item => item.role === 'material') + 1;
    const templateIndex = uploaded.findIndex(item => item.role === 'template') + 1;
    const requestedFocusId = String(body.detailFocus || 'template');
    const focusId = detailFocusRules[requestedFocusId] ? requestedFocusId : 'template';
    const focus = detailFocusRules[focusId];
    const isPocketLining = ['template', 'pocket'].includes(focusId);
    return [
      `为“${productName}”生成一张专业写实的电商服装细节特写。`,
      customPrompt || '按照服装模特图中的真实衣服、指定布料材质和细节模板的画面表现生成单张细节图。',
      `细节部位硬约束：${focus}`,
      `第 ${garmentIndex} 张服装模特图是当前衣服结构和人物的唯一事实依据。必须逐项保留真实衣服的口袋类型、口袋轮廓、开口方向、尺寸比例、位置、袋唇或袋盖、口袋拉链、包边、缝线，以及口袋与门襟、侧缝、下摆、绗线和面片分割的连接关系；同时保留真实门襟、主拉链、袖口、帽领、Logo 和辅料。`,
      isPocketLining
        ? `第 ${materialIndex} 张布料材质图是口袋内衬颜色和表面纹理的唯一事实依据，只能应用于被拉出的口袋内衬以及口袋内可见的同一内衬。必须精确复刻参考材质的综合色调、明度、细密均匀纹理、织纹方向、纹路间距、薄度、低绒感和哑光程度；纹理必须细腻、平整、连续、方向整齐，绒毛短而少。禁止粗颗粒、长毛、卷毛、毛圈、结团、起球、条纹忽粗忽细、重复瓷砖纹、拉伸纹理或塑料感；禁止把材质覆盖到羽绒服外层、皮肤、拉链、Logo、裤装或背景。`
        : `第 ${materialIndex} 张布料材质图只负责当前目标面片的颜色、纹理、织物组织、纹路尺度、厚薄、绒感、哑光或光泽。把该材质自然铺设在第 ${garmentIndex} 张衣服的真实纸样和结构边界内，纹理必须随曲面、绗线、缝线和自然受力正确变化；禁止平铺贴图、重复瓷砖纹、拉伸纹理、塑料感，也不得覆盖到皮肤、头发、内搭、拉链、纽扣、Logo 或背景。`,
      `第 ${templateIndex} 张细节模板图只能决定构图、裁切范围、镜头距离、拍摄角度、手部动作关系、景深、灯光方向和背景留白。必须完全忽略并禁止复制模板图中的人物身份、脸部、服装款式、口袋形状、门襟、拉链、绗线、辅料、商品颜色、面料、Logo、文字和水印。`,
      isPocketLining
        ? `动作硬约束：画面中必须是一只解剖正确的手从第 ${garmentIndex} 张衣服的真实口袋开口处将内衬向外拉出并自然翻开，清楚展示内衬正面。内衬必须仍与口袋内部连接，并保持真实受力、翻折、薄度和遮挡关系；禁止生成独立布片、围巾、手套、第二个口袋、外贴袋、悬浮材质样本、另一只手、多余手指、粘连手指或断裂手指。`
        : '',
      isPocketLining
        ? `版式硬约束：严格对照第 ${templateIndex} 张模板的近景构图。服装局部、真实口袋、被拉出的内衬和手集中在画面左侧约 55% 至 65%；画面右侧约 35% 至 45% 必须是连续、干净、无物体、无文字、无图案的背景留白。不得把主体重新居中，不得用衣袖、身体、道具、材质样本或明显阴影占满右侧留白。`
        : '',
      `不同衣服的口袋形状可以不同。若第 ${templateIndex} 张展示口袋，但第 ${garmentIndex} 张衣服的口袋形状不同，必须保留第 ${garmentIndex} 张的真实口袋，只复用模板的镜头和动作；若第 ${garmentIndex} 张没有对应口袋或结构，绝对不得凭空新增，应改为展示最接近的真实服装细节。结构真实性优先级始终高于模板相似度。`,
      isPocketLining
        ? `外层锁定：除口袋内衬材质和模板要求的手部动作外，第 ${garmentIndex} 张中的羽绒服外层颜色、面料、蓬松度、绗线、门襟、口袋开口、缝线、袖口、下摆、人物、白平衡和曝光全部保持不变。口袋周边只允许出现由手拉动造成的轻微自然受力褶皱，羽绒边缘必须整洁。`
        : '',
      `若最终构图中出现人物脸部、皮肤或手部，身份、肤色、年龄感、手指数量、姿势连贯性和遮挡关系必须来自第 ${garmentIndex} 张模特图。不得换人，不得混入模板人物，不得生成多余手指、粘连手指或错误遮挡。`,
      faceIdentityRealismRule,
      '输出只能是一张完整的写实电商细节摄影图，主体清晰、边缘干净、材质可读、景深自然。禁止拼图、分屏、前后对比、材质样本块、箭头、说明文字、价格、促销信息、水印和边框。',
      `输出前逐项自检：衣服和口袋结构必须来自第 ${garmentIndex} 张，目标区域材质必须精确来自第 ${materialIndex} 张，${isPocketLining ? '拉出内衬动作、左侧主体和右侧留白' : '构图表现'}必须来自第 ${templateIndex} 张。任何模板服装结构污染、口袋变形、${isPocketLining ? '内衬未拉出、右侧无留白、纹理粗乱、' : ''}凭空新增部件、材质越界、人物变化、畸形手或多余文字都必须先修正。`,
    ].filter(Boolean).join(' ');
  }
  if (mode === 'precise-edit') {
    const targetIndex = uploaded.findIndex(item => item.role === 'target') + 1;
    const materialIndex = uploaded.findIndex(item => item.role === 'material') + 1;
    return [
      `对第 ${targetIndex} 张目标商品照片执行严格的局部材质替换。`,
      `主要编辑区域是手部旁边从口袋开口翻出的口袋内衬；仅当用户明确要求时，才允许同步精修口袋开口紧邻的局部羽绒区域。第 ${materialIndex} 张是内衬材质与颜色的最高依据，必须同时复制它的暖白色、象牙白色调和细密低绒抓绒质感；禁止沿用目标图内衬原来的冷灰色、蓝灰色或颗粒状摇粒绒。`,
      '正确材质必须是：短而低的细密绒毛，表面平整、柔软、哑光，带极轻微的顺向绒感和细小经向织纹；整体观感接近参考照片中的暖白色抓绒布面。禁止毛巾布、天鹅绒、麂皮、羊羔绒、珊瑚绒、长毛、卷曲毛圈、颗粒结团、粗糙颗粒或塑料感。',
      customPrompt,
      '材质和颜色替换必须严格限制在原有口袋内衬边界内。除非用户明确要求调整内衬厚度、翻出体积或边缘形态，否则保留内衬原来的翻折形状、厚度、褶皱走势、遮挡关系、边缘轮廓、缝合位置和被手握住后的受力形态，并让暖白抓绒按目标照片原有光线产生自然高光与阴影。',
      '除用户明确要求精修的口袋内衬以及口袋开口邻近羽绒区域外，目标照片其他内容全部锁定：羽绒服外层的浅灰紫颜色、面料、主体体积、绗线、口袋门襟、缝线、袖口、下摆，手部五指、肤色、指甲、姿势和遮挡，裤装、白色背景、灯光、曝光、白平衡、镜头、景深、构图和裁切均不得改变。邻近羽绒区域只允许整理局部充绒分布和多余皱褶，不得改变版型、颜色、面料或缝线位置。',
      '最终只输出一张完整编辑照片，不得拼图、分屏或附带材质样本。输出前自检：口袋内衬必须明显呈现第 2 张参考的暖白色细密抓绒；若仍为冷灰色或颗粒摇粒绒必须修正。除用户明确要求精修的口袋邻近羽绒区域外，若内衬以外有任何可见变化必须恢复。',
    ].filter(Boolean).join(' ');
  }
  if (mode === 'model-master') {
    const identityIndex = uploaded.findIndex(item => item.role === 'model') + 1;
    const stylingIndex = uploaded.findIndex(item => item.role === 'styling') + 1;
    return [
      `为数字模特资产库生成一张“${String(body.digitalModelName || '指定童模').trim().slice(0, 120)}”的写实全身标准母版。`,
      `第 ${identityIndex} 张是唯一人物身份依据和只读身份底片：最终必须是同一个真人，直接继承该图原有面部、头发和真实年龄感；只忽略该图的服装、帽子、耳机、饰品、姿势、背景、文字和拼图排版。`,
      `第 ${stylingIndex} 张是唯一穿搭依据：只提取运营指定的内搭、下装、袜套和鞋履；必须忽略该图里的人物身份、脸部、身体比例、姿势、背景、商品羽绒外套、眼镜、包袋、帽子、文字和拼图排版。`,
      customPrompt,
      faceIdentityRealismRule,
      bodyProportionPreservationRule,
      '呈现形式必须与数字模特库现有标准母版一致：单人、正面、自然站立、双臂放松垂于身体两侧、双脚完整可见、神态平静自然、真实儿童比例。人物从头顶到鞋底完整入镜，居中且高度约占画面 78%，四周留白稳定。',
      '使用干净的暖浅灰色无缝摄影棚背景和地面，柔和高显色目录灯光，只有轻微真实接触影。画面只能出现一位儿童，不得出现商品外套、多人、拼图、分屏、插图、说明文字、Logo、水印、边框、道具或裁切肢体。',
      '输出前逐项自检：人物必须与身份参考是同一个孩子；头身比、肩宽、躯干长度、腿长和四肢关节位置必须与身份参考一致；非商品穿搭必须与指定穿搭完全一致；必须是单张 3:4 全身棚拍母版。任一项不符合时先修正再输出。',
    ].filter(Boolean).join(' ');
  }
  if (mode === 'white') {
    const sanitizedCustomPrompt = sanitizeWhiteGenerationPrompt(customPrompt);
    const operation = body.operation === 'repair' ? 'repair' : 'generate';
    const repairInstruction = String(body.repairInstruction || '').trim().slice(0, 1600);
    const viewPrompt = whiteViewPrompts[body.view] || whiteViewPrompts.front;
    const structureRule = tryonRule(garmentStructureRules, body.garmentStructure || body.hoodType, 'reference');
    const volumeRule = tryonRule(garmentVolumeRules, body.garmentVolume, 'reference');
    const subjectScaleRule = whiteSubjectScaleRules[String(body.whiteSubjectScale || '')] || whiteSubjectScaleRules[74];
    const productReferences = uploaded
      .map((item, index) => ({ ...item, index: index + 1 }))
      .filter(item => item.role === 'product');
    const detailReferences = uploaded
      .map((item, index) => ({ ...item, index: index + 1 }))
      .filter(item => item.role === 'detail');
    const logoReferences = uploaded
      .map((item, index) => ({ ...item, index: index + 1 }))
      .filter(item => item.role === 'logo');
    const materialReferences = uploaded
      .map((item, index) => ({ ...item, index: index + 1 }))
      .filter(item => item.role === 'material');
    const hoodReferences = uploaded
      .map((item, index) => ({ ...item, index: index + 1 }))
      .filter(item => item.role === 'hood');
    const targetReference = uploaded
      .map((item, index) => ({ ...item, index: index + 1 }))
      .find(item => item.role === 'target');
    const exactViewReferences = productReferences.filter(item => item.referenceView === body.view);
    const backReference = productReferences.find(item => item.referenceView === 'back');
    const referenceAuthorityRule = body.view === 'back'
      ? backReference
        ? `第 ${backReference.index} 张是运营明确标注的真实背面参考，背面结构以该图为最高依据，优先级高于所有正面、侧面参考和自定义描述。必须逐项复制真实后背帽子连接、领后结构、绗线、分区、后背 Logo、下摆和侧缝。`
        : '本次没有真实背面参考。背面只能进行保守结构重建：保持已确认的颜色、材质、轮廓、衣长、侧缝、领型或帽型和可连续推导的绗线节奏；绝对禁止把正面拉链、正面门襟、正面口袋或正面 Logo 复制到后背，禁止虚构未经参考确认的后背 Logo、口袋、装饰、拼接和特殊绗线。'
      : exactViewReferences.length
        ? `第 ${exactViewReferences[0].index} 张是当前${body.view === 'front' ? '正面' : body.view === 'left' ? '左侧' : '右侧'}的运营标注参考，当前视角结构优先以该图为准。`
        : '';
    const supportingReferenceRule = [
      hoodReferences.length ? `第 ${hoodReferences.map(item => item.index).join('、')} 张帽子细节图只用于确认帽体、帽口、帽领连接、帽子内衬颜色、绗线和局部褶皱；不得覆盖主图中的整衣版型、衣长、颜色、口袋或拉链。` : '',
      detailReferences.length ? `第 ${detailReferences.map(item => item.index).join('、')} 张细节图只用于确认口袋、拉链、帽领、袖口、下摆、绗线和局部工艺，不能覆盖整件衣服的轮廓或颜色。` : '',
      logoReferences.length ? `第 ${logoReferences.map(item => item.index).join('、')} 张 Logo 图只用于确认标志的真实形状、比例、位置、颜色和清晰度；不得新增、移除、镜像或重绘 Logo。` : '',
      materialReferences.length ? `第 ${materialReferences.map(item => item.index).join('、')} 张材质图只用于确认面料、里料、织纹、绒感、光泽和颜色，纹理必须限制在衣服表面，不能覆盖背景或新增结构。` : ''
    ].filter(Boolean).join(' ');
    if (operation === 'repair') {
      const mainReference = productReferences[0];
      return [
        `对第 ${targetReference?.index || 1} 张当前白底图执行一次严格、克制的商品修复。只输出修复后的单张正面静物白底图。`,
        `第 ${mainReference?.index || 2} 张主图是商品事实的最高依据。版型轮廓、颜色、衣长、肩宽、袖型、下摆、帽领、门襟、拉链、口袋、Logo、绗线数量与位置、面料和蓬松度发生冲突时，必须无条件以主图为准。`,
        `第 ${targetReference?.index || 1} 张当前结果只负责继承已经正确的正面构图、主体大小、白底、光影方向和整体质感。它不是商品结构或颜色依据，当前结果中与主图不一致的部分必须被纠正。`,
        supportingReferenceRule,
        repairInstruction ? `本次明确修复意见：${repairInstruction}` : '只修正与主图不一致的商品事实，其余已经正确的部分保持不变。',
        '编辑范围最小化：只改变修复意见明确指出的错误以及为恢复主图事实所必需的相邻像素。未提及且已经正确的版型、颜色、结构、构图、光影、面料和背景必须保持。禁止借修复之名重新设计、重新配色、增加细节或整体重绘。',
        structureRule,
        volumeRule,
        garmentSurfaceWrinkleRule,
        subjectScaleRule,
        viewPrompt,
        '绗线硬锁定：逐条核对主图中的绗线数量、方向、间距、起止位置、左右对应和分格体积。不得自动增减、合并、移动或改成更均匀的另一套分格。',
        '颜色硬锁定：综合色相、明度、饱和度、拼色边界、帽子内衬颜色和辅料颜色必须贴合主图或对应局部参考。不得受当前结果色偏、背景、曝光或审美优化影响。',
        '表面质量：清除灰雾、脏污、斑驳、随机密集皱纹和过强塑料高光。保留真实细腻的羽绒面料、清楚的压线、均匀蓬松的分格和柔和可控的高光，不得磨平成塑料，也不得制造做旧颗粒。',
        whiteBackgroundIntegrityRule,
        '输出前逐项对照主图自检：版型、颜色、帽子、口袋、拉链、Logo、绗线和面料必须全部一致；修复意见必须落实；未要求变化的正确区域必须保持。任何一项不符时先修正再输出。'
      ].filter(Boolean).join(' ');
    }
    return [
      `以提供的 ${productCount || 1} 张参考图中的“${productName}”为唯一商品依据。`,
      sanitizedCustomPrompt || '生成专业电商纯商品白底棚拍图。只保留参考图中的目标服装，不保留参考图的构图、环境、人物或光影。商品居中，主体约占画面 74%，四周保留至少 12% 安全留白；商品最高点、领口、袖口、侧缝和下摆必须完整入镜。',
      whiteReferenceIsolationRule,
      viewPrompt,
      referenceAuthorityRule,
      supportingReferenceRule,
      structureRule,
      volumeRule,
      garmentSurfaceWrinkleRule,
      subjectScaleRule,
      '强制一致性要求：必须保持商品颜色、版型、Logo、拉链、口袋、领型、帽子有无、绗线和面料质感完全一致。',
      '质感验收要求：轮廓有型但不重做版型，填充蓬松但不过度鼓胀，面料、绗线、门襟、拉链、口袋和边缘清晰可读。',
      '强制完整性要求：商品必须完整入镜，四周保留安全留白，商品最高点、领口、袖口、侧缝和下摆均不得被裁切或超出画布。',
      '强制纯净要求：画面只能出现一件商品。绝对禁止人物、模特、儿童、成人、面部、头发、头颈、皮肤、手、脚、四肢、身体局部、人体轮廓、人体倒影、假人模特、隐形人台、人台残留、衣架、支架以及任何人形阴影；不得用人体穿着或撑起衣服。',
      '每张图只展示一个视角、一个商品，不得拼图、分屏或同时出现多个角度。',
      whiteBackgroundIntegrityRule,
      '不得增加文字、价格、促销标签、道具或未经确认的功能元素。',
    ].join(' ');
  }
  const indexesForRole = role => uploaded.flatMap((item, index) => item.role === role ? [index + 1] : []);
  const productReferenceIndexes = indexesForRole('product');
  const detailReferenceIndexes = indexesForRole('detail');
  const logoReferenceIndexes = indexesForRole('logo');
  const materialReferenceIndexes = indexesForRole('material');
  const modelReferenceIndex = indexesForRole('model')[0] || 0;
  const stylingReferenceIndex = indexesForRole('styling')[0] || 0;
  const poseReferenceIndex = indexesForRole('pose')[0] || 0;
  const continuityReferenceIndex = indexesForRole('continuity')[0] || 0;
  const hasLockedThreeViews = productReferenceIndexes.length >= 3 && Array.isArray(body.tryonReferenceLabels) && body.tryonReferenceLabels.length >= 3;
  const shotSetId = ['closed', 'open', 'open-half', 'free'].includes(String(body.tryonShotSet || '')) ? String(body.tryonShotSet) : 'closed';
  const shotSetLabel = ({ open: '敞开全身套组', 'open-half': '敞开半身套组', closed: '拉链套组', free: '自由动作组' })[shotSetId];
  const shotLabel = String(body.tryonShotLabel || '上身效果').trim().slice(0, 120);
  const shotPrompt = String(body.tryonShotPrompt || '').trim().slice(0, 1200);
  const framing = body.tryonFraming === 'half' ? 'half' : 'full';
  const hoodWear = body.tryonHoodWear === 'worn' ? 'worn' : 'down';
  const zipperState = lockedTryonZipperState(shotSetId, body.tryonZipper);
  const lockedTryonBody = { ...body, tryonShotSet: shotSetId, tryonZipper: zipperState };
  const overriddenCustomPrompt = applyTryonSettingsToPrompt(
    customPrompt || '让所提供的欧美童模自然穿着该商品，并参考姿势图保持动作。输出专业电商棚拍风格的欧美童模全身上身图，童模年龄与身体比例自然，头顶到鞋底完整入镜，四周留有安全边距，背景简洁。',
    lockedTryonBody
  );
  const zipperPriorityRule = zipperState === 'open'
    ? '拉链敞开是本次任务的最高优先级可编辑项，并明确覆盖商品原图、模板或自定义提示词中的“保持闭合”“保持拉链状态”等冲突内容。最终图必须同时满足：拉头位于最底端、左右门襟从领口到下摆分开、整段拉链牙没有咬合、内搭在前襟开口中可见。任一条件不满足都视为生成失败，必须修正后再输出。'
    : zipperState === 'closed'
      ? '拉链闭合是本次任务的最高优先级可编辑项，并覆盖商品图、模特图、姿势图、定妆参考、模板或自定义提示词中的任何敞开状态。即使输入参考图的拉链是敞开的，也必须在最终图中把同一条拉链从下摆到领口完整拉合：整段拉链牙连续咬合，拉头位于领口允许的最高位置，左右门襟贴合闭合，正面不得露出内搭。绝对禁止拉头停在底端或胸腹位置、左右门襟分离、拉链牙断开、前襟敞开或内搭从门襟区域可见；任一条件不满足都视为生成失败，必须修正后再输出。'
      : '拉链开合状态不做编辑，严格复制商品参考图。';
  const continuityRule = continuityReferenceIndex
    ? `第 ${continuityReferenceIndex} 张是本套组首张已生成的定妆和定景参考。它只负责锁定同一套穿搭、摄影棚背景、地面、灯光、曝光、阴影和相机质感；人物面部身份和身体骨架比例必须继续以第 ${modelReferenceIndex} 张原始模特母版为最高依据，禁止继承首张生成图里可能出现的头身比、腿长或肩宽偏差。穿搭必须逐项复制同一内搭、下装、袜子、鞋、配饰，以及每一项的颜色、材质、纹理和搭配方式，不得换装或增删配饰。当前镜头只能改变视角、姿势和本套组明确指定的拉链开合状态。`
    : `当前是本套组首张定妆和定景图。必须以第 ${modelReferenceIndex} 张原始模特母版建立可复用基准，${stylingReferenceIndex ? `按第 ${stylingReferenceIndex} 张穿搭参考固定内搭、下装、袜子、鞋和配饰，` : '同时固定内搭、下装、袜子、鞋和配饰，'}并固定摄影棚背景、地面、灯光、曝光、阴影和相机质感，供后续镜头继承。`;
  const framingRule = framing === 'half'
    ? '当前镜头的标准半身景别是最高优先级构图规则，并覆盖自定义提示词中的任何全身要求。画面范围必须从头顶到大腿中部，头部、双臂、商品领口、门襟、口袋和衣服下摆必须完整入镜；腿部和鞋不要求入镜。禁止裁成胸像、头像或商品局部特写。'
    : '当前镜头的标准全身景别是最高优先级构图规则，并覆盖自定义提示词中的任何半身、七分身或特写要求。必须从头顶到鞋底完整入镜，头部、双臂、衣服、腿部和鞋均不得被裁切；人物高度约占画面 72% 至 80%，四周保留稳定安全留白。';
  const modelInputRule = modelReferenceIndex
    ? `第 ${modelReferenceIndex} 张是唯一人物身份母版和只读身份底片，只用于继承同一真人的面部、头发、肤色、真实年龄感和身体比例，必须忽略其原有服装；`
    : continuityReferenceIndex
      ? `本镜头不再使用原始模特图，第 ${continuityReferenceIndex} 张定妆参考同时作为唯一人物身份依据；`
      : '没有输入其他真人姿势参考，动作和身体朝向只按当前镜头文字执行；';
  const identityAuthorityRule = modelReferenceIndex
    ? `人物身份与身体骨架绝对锁定：第 ${modelReferenceIndex} 张身份母版的原始人脸和身体比例优先级高于动作、服装、灯光和构图；若发生冲突，保留原始身份与骨架。${faceIdentityRealismRule}${bodyProportionPreservationRule}`
    : '';
  const productReferenceDescription = productReferenceIndexes.join('、');
  const supportingReferenceDescription = [
    detailReferenceIndexes.length ? `第 ${detailReferenceIndexes.join('、')} 张细节图只用于确认衣服局部结构和工艺` : '',
    logoReferenceIndexes.length ? `第 ${logoReferenceIndexes.join('、')} 张 Logo 图只用于确认标志形状、比例、位置和颜色` : '',
    materialReferenceIndexes.length ? `第 ${materialReferenceIndexes.join('、')} 张材质图只用于确认面料、里料、织纹和综合色彩` : ''
  ].filter(Boolean).join('；');
  const poseInputRule = poseReferenceIndex
    ? `第 ${poseReferenceIndex} 张只用于确定当前动作、身体朝向和关节角度，必须完全忽略其人物身份、脸部、发型、身体比例、骨段长度、肩宽、腿长、服装、鞋袜、配饰、背景、灯光和景别；`
    : continuityReferenceIndex
      ? '本镜头不再输入其他人物姿势图，身体朝向、动作和景别只按当前镜头文字硬约束执行；'
      : '';
  const stylingInstruction = String(body.stylingReferenceInstruction || '').trim().slice(0, 1200);
  const stylingInputRule = stylingReferenceIndex
    ? `第 ${stylingReferenceIndex} 张是独立穿搭参考，只允许决定非商品服饰：内搭、下装、袜子、鞋和配饰。${stylingInstruction || '采用运营指定的同一套搭配。'}必须完全忽略该图里的人物身份、脸部、发型、身体比例、姿势、商品外套、背景和灯光；图中出现的任何外套都不得覆盖第 ${productReferenceDescription} 张商品参考。`
    : '';
  const hoodWearRule = hoodWear === 'worn'
    ? '帽子佩戴状态硬锁定：仅当商品参考图确认有帽时，本镜头必须把同一顶帽子自然戴在头上，帽体、帽口、绗线和连接结构不得变化；无帽款不得新增帽子。'
    : '帽子佩戴状态硬锁定：商品有帽时，帽子必须放下并自然贴在后背，不得戴在头上；商品无帽时保持无帽，绝对不得新增帽子。';
  return [
    `使用商品参考图中的“${productName}”。`,
    zipperPriorityRule,
    overriddenCustomPrompt,
    poseReferenceIndex
      ? `指定童模：${body.digitalModelName || '已上传欧美童模'}；首张指定姿势：${body.poseName || '已上传姿势参考'}。`
      : `指定童模：${body.digitalModelName || '已上传欧美童模'}，身份严格继承第 ${modelReferenceIndex} 张模特母版；当前动作、身体朝向与景别仅按“${shotLabel}”镜头文字执行。`,
    `拍摄套组与镜头硬约束：${shotSetLabel}，当前只生成“${shotLabel}”这一张。${shotPrompt} 每次任务只允许输出当前一个镜头，不得拼图、分屏或同时出现其他角度。`,
    hasLockedThreeViews ? `商品参考图第 ${productReferenceIndexes.slice(0, 3).join('、')} 张依次为同一商品的正面、侧面、背面白底图，三张必须共同作为唯一商品事实依据。${String(body.tryonWhiteSourceName || '').trim().slice(0, 120) ? `来源：${String(body.tryonWhiteSourceName).trim().slice(0, 120)}。` : ''}` : `第 ${productReferenceDescription} 张为商品参考图。`,
    `输入图用途硬隔离：第 ${productReferenceDescription} 张只用于确定商品外套；${modelInputRule}${stylingInputRule}${poseInputRule}${continuityReferenceIndex ? `第 ${continuityReferenceIndex} 张锁定整套穿搭、背景和灯光，但不能覆盖原始模特母版中的脸、身体骨架或头身比例。` : ''}严禁把商品图、穿搭图或姿势图中的非授权人物、脸部、身体比例、商品外套、背景或构图裁切方式带入结果。`,
    supportingReferenceDescription ? `补充资料职责隔离：${supportingReferenceDescription}。它们只能补充对应局部事实，不能改变衣服整体版型、穿搭、人物身份或动作。` : '',
    identityAuthorityRule,
    continuityRule,
    framingRule,
    hoodWearRule,
    tryonRule(garmentStructureRules, body.garmentStructure || body.hoodType, 'reference'),
    tryonRule(garmentVolumeRules, body.garmentVolume, 'reference'),
    garmentSurfaceWrinkleRule,
    '商品结构硬锁定：商品参考图优先级最高。肩线位置、胸围轮廓、袖窿、袖长、衣长、下摆宽度、领型或帽型、口袋位置、门襟宽度、分割比例、充绒体积、绗线数量与间距均不得改变；版型和衣长选项只决定模特尺码与穿着松量，禁止重做纸样。',
    '商品材质硬锁定：逐项复制参考图中的面料组织、织物密度、厚薄、蓬松度、填充块体积、哑光或光泽、褶皱方式、走线、压线和边缘质感。不得替换成皮革、塑料、缎面、羊羔绒或其他材质，不得磨平纹理或产生廉价塑料感。',
    '除明确选择的拉链开合状态外，必须保持商品颜色、Logo、拉链牙、拉头、门襟、口袋、帽型和绗线完全一致。任何可编辑提示词与本结构、材质硬锁定冲突时，以硬锁定为准。',
    `最终拉链验收再次锁定：${zipperPriorityRule}`,
    '背景硬锁定：全套使用同一标准白色无缝摄影棚背景，背景、地面交界、灯光方向、亮度、色温、阴影密度和相机质感必须与首张一致，不得出现灰底、渐变、窗景、道具或新的场景元素。',
    '质感验收要求：服装轮廓有型、填充蓬松但不夸张，面料、绗线、拉链、口袋和边缘清晰；人物面部、身体骨架与头身比例必须执行方案 E 锁定。',
    '输出前逐项自检：必须是同一位模特、同一张脸、同一发型、同一头身比、同一肩宽和躯干长度、同一腿身比与关节位置、同一整套穿搭与鞋履、同一件商品、同一背景和同一灯光；景别、朝向、动作与拉链状态必须准确。任一项不一致时先修正再输出。',
    '不得生成成人模特或非欧美童模，不得输出仅仅相似但不是同一人的脸，不得改变商品结构，不得增加文字、价格或促销标签。',
  ].join(' ');
}

async function createKieTask(body, runtime = {}) {
  const hasInjectedKieRequest = typeof runtime.requestKie === 'function';
  if (!kieApiKey && !hasInjectedKieRequest) throw httpError('KIE_API_KEY 未配置', 503);
  const clientRequestId = String(body.clientRequestId || '').trim();
  if (clientRequestId && !/^[A-Za-z0-9:._-]{1,240}$/.test(clientRequestId)) throw httpError('clientRequestId 格式无效');
  const mode = String(body.mode || '');
  if (!allowedModes.has(mode)) throw httpError('当前只允许商品白底图、模特上身图、口袋内衬特写、产品细节图、产品详情页、数字模特母版和精准局部编辑接入 Kie.ai');
  if (mode === 'white' && !whiteViewPrompts[body.view]) throw httpError('白底图视角必须为 front、left、right、side 或 back');
  const images = Array.isArray(body.images) ? body.images.slice(0, 6) : [];
  if (!images.length) throw httpError('至少需要一张商品参考图');
  if (mode === 'white' && body.operation === 'repair' && (!images.some(image => image.role === 'target') || !images.some(image => image.role === 'product'))) throw httpError('白底图修复必须同时提供当前结果和原始主图');
  if (mode === 'tryon' && !images.some(image => image.role === 'model') && !images.some(image => image.role === 'continuity')) throw httpError('模特上身图缺少欧美童模或定妆参考图');
  if (mode === 'tryon' && !images.some(image => image.role === 'pose') && !images.some(image => image.role === 'continuity') && !String(body.tryonShotPrompt || '').trim()) throw httpError('模特上身图缺少姿势参考或镜头动作说明');
  if (mode === 'model-master' && (!images.some(image => image.role === 'model') || !images.some(image => image.role === 'styling'))) throw httpError('数字模特母版必须同时提供身份参考和穿搭参考');
  if (mode === 'precise-edit' && (!images.some(image => image.role === 'target') || !images.some(image => image.role === 'material'))) throw httpError('精准局部编辑必须同时提供目标图和材质参考图');
  if (mode === 'detail-workflow' && (!images.some(image => image.role === 'garment') || !images.some(image => image.role === 'material') || !images.some(image => image.role === 'template'))) throw httpError('口袋内衬特写必须同时提供服装模特图、布料材质图和细节模板图');
  if (mode === 'product-detail-image' && !images.some(image => image.role === 'product')) throw httpError('产品细节图必须提供商品参考图');
  if (mode === 'product-detail-image' && images.length !== 1) throw httpError('产品细节图必须一张原图对应一个生成任务，请逐张确认生成内容');
  if (mode === 'product-detail-image' && !productDetailImageModuleIds.has(String(body.productDetailImageModuleId || ''))) throw httpError('产品细节图项目无效，请重新选择参考图中可见的细节');
  if (mode === 'product-detail-image' && body.productDetailImageModuleId === 'custom-detail' && !String(body.productDetailImageModuleLabel || '').trim()) throw httpError('自定义产品细节必须填写这张图要生成的内容');
  if (mode === 'product-detail' && (!images.some(image => image.role === 'product') || !images.some(image => image.role === 'look') || !images.some(image => image.role === 'detail') || !images.some(image => image.role === 'data'))) throw httpError('产品详情页必须同时提供商品图、模特上身图、工艺细节图和参数尺码资料');

  const aspectRatio = allowedRatios.has(body.aspectRatio)
    ? body.aspectRatio
    : ['tryon', 'product-detail-image', 'product-detail'].includes(mode)
      ? '3:4'
      : ['model-master', 'precise-edit'].includes(mode)
        ? 'auto'
        : '1:1';
  const requestedModel = mode === 'model-master'
    ? identityPreservingKieModel
    : body.model || (['tryon', 'product-detail-image', 'product-detail'].includes(mode) ? identityPreservingKieModel : 'nano-banana-pro');
  if (!allowedKieModels.has(requestedModel)) throw httpError('Kie 生成模型参数无效，请重新选择 GPT Image 2、Nano Banana Edit、Nano Banana 2 或 Nano Banana Pro');
  const model = requestedModel;
  const supportsResolution = resolutionKieModels.has(model);
  if (supportsResolution && body.resolution && body.resolution !== 'default' && !allowedResolutions.has(body.resolution)) {
    throw httpError(`${model} 分辨率必须为 1K、2K 或 4K`);
  }
  const resolution = supportsResolution && allowedResolutions.has(body.resolution) ? body.resolution : supportsResolution ? '1K' : 'default';
  if (model === identityPreservingKieModel && resolution !== '1K' && ['auto', '4:5', '5:4'].includes(aspectRatio)) {
    throw httpError('GPT Image 2 的 auto、4:5 和 5:4 画幅只支持 1K；请求 2K/4K 时请选择明确的其它画幅比例');
  }
  if (model === identityPreservingKieModel && resolution === '4K' && aspectRatio === '1:1') {
    throw httpError('GPT Image 2 不支持 1:1 原生 4K；请选择 2:3、3:2、3:4、4:3、9:16 或 16:9 等明确画幅');
  }
  const requestedFormat = allowedOutputFormats.has(body.outputFormat) ? body.outputFormat : 'png';
  const isGptImage = model === 'gpt-image-2-image-to-image';
  const usesImageInput = model === 'nano-banana-pro' || model === 'nano-banana-2';
  const outputFormat = isGptImage ? 'png' : usesImageInput ? requestedFormat : (requestedFormat === 'jpg' ? 'jpeg' : 'png');
  const uploaded = await Promise.all(images.map((image, index) => resolveImageInput(image, index)));
  const input = isGptImage
    ? {
        prompt: buildPrompt(mode, body, uploaded),
        input_urls: uploaded.map(item => item.url),
        aspect_ratio: aspectRatio,
      }
    : {
        prompt: buildPrompt(mode, body, uploaded),
        [usesImageInput ? 'image_input' : 'image_urls']: uploaded.map(item => item.url),
        output_format: outputFormat,
        aspect_ratio: aspectRatio,
      };
  if (supportsResolution) input.resolution = resolution;
  const requestBody = {
    model,
    input,
  };
  if (kieCallbackUrl) requestBody.callBackUrl = kieCallbackUrl;
  const requestKie = hasInjectedKieRequest ? runtime.requestKie : kieRequest;
  const requestFingerprint = createHash('sha256').update(JSON.stringify(requestBody)).digest('hex');
  const responseMetadata = {
    model: requestBody.model,
    sourceCount: uploaded.length,
    aspectRatio,
    resolution,
    outputFormat,
    clientRequestId,
    tryonShotSet: mode === 'tryon' ? String(body.tryonShotSet || 'closed') : '',
    tryonZipper: mode === 'tryon' ? lockedTryonZipperState(String(body.tryonShotSet || ''), body.tryonZipper) : '',
  };
  const now = Date.now();
  for (const [key, entry] of kieCreateRequestCache) {
    if (entry.expiresAt <= now) kieCreateRequestCache.delete(key);
  }
  const cachedRequest = clientRequestId ? kieCreateRequestCache.get(clientRequestId) : null;
  if (cachedRequest && cachedRequest.fingerprint !== requestFingerprint) {
    throw httpError('clientRequestId 已用于不同的生成配置，请创建新的任务版本后重试', 409);
  }
  let requestPromise = cachedRequest?.promise || null;
  const reusedRequest = Boolean(requestPromise);
  if (!requestPromise) {
    requestPromise = requestKie('https://api.kie.ai/api/v1/jobs/createTask', {
      method: 'POST',
      body: JSON.stringify(requestBody),
    }).then(payload => {
      const taskId = payload?.data?.taskId;
      if (!taskId) throw new Error('Kie.ai 未返回 taskId');
      return { taskId, ...responseMetadata };
    });
    if (clientRequestId) {
      kieCreateRequestCache.set(clientRequestId, { promise: requestPromise, fingerprint: requestFingerprint, expiresAt: now + kieCreateRequestCacheTtlMs });
      while (kieCreateRequestCache.size > kieCreateRequestCacheMax) kieCreateRequestCache.delete(kieCreateRequestCache.keys().next().value);
    }
  }
  let result;
  try {
    result = await requestPromise;
  } catch (error) {
    if (clientRequestId && kieCreateRequestCache.get(clientRequestId)?.promise === requestPromise) kieCreateRequestCache.delete(clientRequestId);
    throw error;
  }
  return {
    ...result,
    idempotentReplay: reusedRequest,
  };
}

export { buildPrompt, createKieTask };

async function getKieTask(taskId) {
  const payload = await kieRequest(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(taskId)}`);
  const data = payload?.data || {};
  let result = {};
  let requestParams = {};
  let requestInput = {};
  try {
    result = typeof data.resultJson === 'string' ? JSON.parse(data.resultJson || '{}') : (data.resultJson || {});
  } catch {
    result = {};
  }
  try {
    const rawParams = data.param || data.paramJson || '{}';
    requestParams = typeof rawParams === 'string' ? JSON.parse(rawParams || '{}') : (rawParams || {});
  } catch {
    requestParams = {};
  }
  try {
    requestInput = typeof requestParams.input === 'string'
      ? JSON.parse(requestParams.input || '{}')
      : (requestParams.input || {});
  } catch {
    requestInput = {};
  }
  const resultUrls = Array.isArray(result.resultUrls) ? result.resultUrls : [];
  const resultImages = data.state === 'success' && resultUrls.length
    ? await Promise.all(resultUrls.map(url => inspectRemoteImage(url)))
    : [];
  return {
    taskId: data.taskId || taskId,
    state: data.state || 'waiting',
    progress: Number(data.progress || 0),
    resultUrls,
    resultImages,
    failCode: data.failCode || '',
    failMsg: data.failMsg || '',
    creditsConsumed: data.creditsConsumed ?? null,
    requestModel: requestParams.model || data.model || '',
    requestResolution: requestInput.resolution || '',
    requestAspectRatio: requestInput.aspect_ratio || '',
    requestOutputFormat: requestInput.output_format || '',
  };
}

function normalizeApiPath(pathname) {
  return pathname.startsWith('/bj-studio/api/') ? pathname.slice('/bj-studio'.length) : pathname;
}

async function handleApi(request, response, pathname) {
  if (request.method === 'GET' && pathname === '/api/kie/health') {
    return sendJson(response, 200, {
      ok: true,
      configured: Boolean(kieApiKey),
      provider: 'Kie.ai',
      models: ['gpt-image-2-image-to-image', 'google/nano-banana-edit', 'nano-banana-2', 'nano-banana-pro'],
      identityPreservingModel: identityPreservingKieModel,
      identityPolicy: 'scheme-e',
      nativeFourKValidation: 'server-image-header',
      enabledModes: ['white', 'tryon', 'detail-workflow', 'product-detail-image', 'product-detail', 'model-master', 'precise-edit'],
    });
  }
  if (request.method === 'POST' && pathname === '/api/kie/tasks') {
    if (rateLimit(request, response)) return;
    const body = await readJson(request);
    const task = await createKieTask(body);
    return sendJson(response, 200, { ok: true, data: task });
  }
  const match = /^\/api\/kie\/tasks\/([^/]+)$/.exec(pathname);
  if (request.method === 'GET' && match) {
    const task = await getKieTask(decodeURIComponent(match[1]));
    return sendJson(response, 200, { ok: true, data: task });
  }
  return sendJson(response, 404, { ok: false, message: 'API endpoint not found' });
}

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

async function serveStatic(response, pathname) {
  let relativePath = pathname.startsWith('/bj-studio/') ? pathname.slice('/bj-studio/'.length) : pathname.slice(1);
  if (!relativePath || relativePath.endsWith('/')) relativePath += 'index.html';
  const filePath = path.resolve(prototypeDir, relativePath);
  if (!filePath.startsWith(`${path.resolve(prototypeDir)}${path.sep}`)) {
    return sendJson(response, 403, { ok: false, message: 'Forbidden' });
  }
  try {
    const data = await fs.readFile(filePath);
    response.writeHead(200, {
      'Content-Type': mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream',
      'Cache-Control': /\.(?:html|js|css)$/i.test(filePath) ? 'no-store, max-age=0' : 'public, max-age=300',
      'X-Content-Type-Options': 'nosniff',
      'Referrer-Policy': 'same-origin',
    });
    response.end(data);
  } catch (error) {
    if (error.code === 'ENOENT') return sendJson(response, 404, { ok: false, message: 'Not found' });
    throw error;
  }
}

const server = http.createServer(async (request, response) => {
  try {
    const url = new URL(request.url || '/', `http://${request.headers.host || 'localhost'}`);
    const apiPath = normalizeApiPath(url.pathname);
    if (apiPath.startsWith('/api/')) return await handleApi(request, response, apiPath);
    return await serveStatic(response, url.pathname);
  } catch (error) {
    const statusCode = Number(error.statusCode || 500);
    console.error('[BJ Studio]', error);
    return sendJson(response, statusCode >= 400 && statusCode < 600 ? statusCode : 500, {
      ok: false,
      message: error.message || '服务器处理失败',
    });
  }
});

const isDirectEntry = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectEntry) {
  server.listen(port, host, () => {
    console.log(`BJ Studio running at http://${host}:${port}`);
    console.log(`Kie.ai integration: ${kieApiKey ? 'configured' : 'KIE_API_KEY missing'}`);
  });
}
