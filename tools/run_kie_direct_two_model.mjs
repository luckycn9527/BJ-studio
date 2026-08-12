import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const api = 'http://127.0.0.1:8765/api/kie';
const sourceRefsRoot = 'D:\\workspace\\BJ-studio\\output\\flatlay-pilot-20260805\\06-true-h1-clean\\references';
const hoodRefsRoot = 'D:\\workspace\\BJ-studio\\output\\flatlay-pilot-20260805\\05-hood-down-h1\\references';
const cleanStyleReference = 'C:\\Users\\admin\\AppData\\Local\\Temp\\ade593753f3545639c772cffd4a6eecd.png';
const runRoot = 'D:\\workspace\\BJ-studio\\output\\flatlay-direct-two-model-20260806';
const promptsRoot = path.join(runRoot, 'prompts');
const manifestPath = path.join(runRoot, 'manifest.json');
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const terminalStates = new Set(['success', 'fail', 'failed', 'error']);

const allJobs = [
  {
    id: 'T-6014', styleFolder: '（T-6014）X2602418040FWXT', colorFolder: '黑色', scale: '68',
    details: 'matte black mid-thigh puffer coat; broad horizontal down chambers; black center zipper; two rectangular front pockets with X-box reinforcement; circular sleeve patch; clean chest without a logo; straight long hem',
    hoodRef: 'hood-down-02.jpg', hood: 'The attached black padded hood is worn DOWN behind the stand collar and shoulders as a low folded layer. It must not rise into a tall oval or ring above the collar.',
  },
  {
    id: 'T-6016', styleFolder: '（T-6016）X2602419238FWXT', colorFolder: '浅海蓝', scale: '72',
    details: 'pale light-sea-blue hip-length puffer; broad horizontal down chambers; matching pale center zipper; small black mountain and Since 1999 chest mark; two vertical zip pockets; black inner cuffs; no circular sleeve patch',
    hoodRef: 'hood-down-02.jpg', hood: 'The attached padded hood is worn DOWN behind the neck and shoulders as a low soft crescent, with matching pale lining. It must not stand upright above the collar.',
  },
  {
    id: 'T-6029', styleFolder: '（T-6029）X260247818FWXT', colorFolder: '灰色', scale: '72',
    details: 'cool very-light gray short technical puffer; black center zipper and two vertical black pocket zippers; circular gray sleeve patch; black inner cuffs; controlled technical down volume; clean chest',
    hoodRef: 'hood-down-02.jpg', hood: 'The attached padded hood is worn DOWN behind the high collar and shoulders. Only a low folded outer contour may be visible; never create a raised hood opening.',
  },
  {
    id: 'T-6037', styleFolder: '（T-6037）X2602420042FT', colorFolder: '天青蓝', scale: '72',
    details: 'pale sky-blue hip-length puffer; broad horizontal down chambers; black center zipper and black vertical pocket zippers; circular black sleeve patch; small black woven tag near lower hem; clean chest',
    hoodRef: 'hood-down-02.jpg', hood: 'The attached padded hood is worn DOWN behind the high collar and shoulders as a low folded sky-blue layer with matching lining. It must not form a tall opening above the collar.',
  },
  {
    id: 'T-6065', styleFolder: '（T-6065）X2602419244FWXT', colorFolder: '矿蓝色', scale: '68',
    details: 'vivid mineral-blue mid-thigh coat; high padded stand collar; warm-metal snaps; black mountain and Since 1999 chest mark; circular sleeve patch; front welt pockets; black inner cuffs',
    hoodRef: 'hood-down-01.jpg', hood: 'The detachable hood remains attached but hangs fully DOWN behind the high stand collar and shoulders. Show at most a low mineral-blue outer crescent and a very thin black lining edge; never a tall hood ring, upright opening or side flaps around the collar.',
  },
  {
    id: 'T-6073', styleFolder: '（T-6073）X2602420038FT', colorFolder: '晶蓝色', scale: '74',
    details: 'very pale crystal-blue short puffer; tall padded stand collar; shoulder hood-attachment tabs and silver snaps; concealed center closure; simple angled welt pockets; no chest logo and no sleeve patch',
    hoodRef: 'hood-down-02.jpg', hood: 'The detachable hood remains attached but hangs naturally DOWN behind the shoulders as a low folded layer. The tall stand collar remains the highest front element; never create an upright hood opening.',
  },
  {
    id: 'T-6074', styleFolder: '（T-6074）X2602420040FT', colorFolder: '天青蓝', scale: '74',
    details: 'pale sky-blue short puffer; same-color center and pocket zippers; circular sleeve patch; rounded broad down chambers',
    hoodRef: 'hood-down-02.jpg', hood: 'The integrated padded hood falls fully DOWN behind the high collar and shoulders with same-color lining. It appears only as a low folded layer, never as a raised oval or ring.',
  },
];

const args = Object.fromEntries(process.argv.slice(2).map(arg => {
  const [key, ...rest] = arg.replace(/^--/, '').split('=');
  return [key, rest.join('=') || 'true'];
}));
const stage = args.stage || 'nano';
const selectedIds = new Set((args.ids || allJobs.map(job => job.id).join(',')).split(','));
const jobs = allJobs.filter(job => selectedIds.has(job.id));
if (!['nano', 'nano-hood-fix', 'nano-hood-side', 'nano-hood-text', 'nano-color-hood-closed', 'nano-real-rebuild', 'nano-real-t6029', 'gpt', 'gpt-structure', 'gpt-structure-t6029', 'gpt-structure-t6029-v3', 'gpt-structure-t6029-v4', 'nano-final', 'nano-final-t6029', 'nano-final-t6029-clean', 'nano-final-t6029-h1', 'nano-final-t6029-v3', 'nano-final-t6029-v4'].includes(stage)) throw new Error(`Unsupported stage: ${stage}`);
if (!jobs.length) throw new Error('No matching jobs');

function mime(file) {
  const extension = path.extname(file).toLowerCase();
  return extension === '.png' ? 'image/png' : extension === '.webp' ? 'image/webp' : 'image/jpeg';
}

async function localImage(file, role, referenceView) {
  return {
    dataUrl: `data:${mime(file)};base64,${(await fs.readFile(file)).toString('base64')}`,
    fileName: path.basename(file),
    role,
    referenceView,
  };
}

function remoteImage(url, role, referenceView) {
  return { url, role, referenceView };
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
        headers: { Range: `bytes=${start}-${end}`, Accept: 'image/png,image/jpeg,*/*', 'User-Agent': 'BJ-Studio/1.0 image-download' },
        signal: AbortSignal.timeout(90_000),
      });
      if (!response.ok && response.status !== 206) throw new Error(`Download HTTP ${response.status}`);
      return { buffer: Buffer.from(await response.arrayBuffer()), contentRange: response.headers.get('content-range') || '' };
    } catch (error) {
      lastError = error;
      if (attempt < 4) await sleep(1200 * attempt);
    }
  }
  throw lastError;
}

async function downloadRanged(url, stem) {
  const chunkSize = 512 * 1024;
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
  const file = Buffer.concat(chunks, total);
  const meta = readImageDimensions(file);
  if (!meta?.width || !meta?.height) throw new Error('Unsupported output image');
  const output = `${stem}.${meta.format === 'jpeg' ? 'jpg' : meta.format}`;
  await fs.writeFile(output, file);
  return {
    file: output,
    resultUrl: url,
    width: meta.width,
    height: meta.height,
    format: meta.format,
    bytes: file.length,
    sha256: createHash('sha256').update(file).digest('hex'),
  };
}

function nanoPrompt(job) {
  return `Use case: product-mockup. Create a complete final-quality structure-and-material master for ${job.id}, reconstructed only from the supplied REAL product photographs. Do not include the child, mannequin, hanger or any body form.\n\nReference authority:\nImage 1 is the primary real front product reference for exact color, silhouette, length, chamber layout, closures, pockets, trims, labels and branding.\nImages 2 and 3 are real photographed close-ups and are the highest authority for the shell finish and seam behavior.\nImage 4 is a real secondary product view for hood attachment, side depth and construction.\nImage 5 is a real back product view for hood and back construction only.\nNo image is a license to invent a different design.\n\nExact product: ${job.details}. ${job.hood}\n\nGenerate a centered, straight-on, fully closed, symmetrical white-background catalog product image. Preserve the real number and spacing of down chambers, correct pocket placement, correct hardware, correct logos and labels. The down filling is full and resilient: each chamber has clear rounded inflation, while quilting lines remain narrow, depressed and visually distinct. The garment must look three-dimensional and well-shaped, not flat or overstuffed.\n\nSurface standard: newly manufactured, clean, evenly dyed high-density nylon. At normal catalog viewing distance, every individual baffle reads as one clean solid base color. Inside a panel, do not create random light/dark islands, cloudy patches, gray contamination, marbling, brushed grain, speckles or repeated noise. Tonal change is allowed only as one broad continuous lighting gradient across the whole garment, a narrow shadow at each quilting seam, and a few tiny folds immediately beside seams or tension points. Keep sheen restrained and realistic, never glossy, waxy or metallic.\n\nLighting: pure #FFFFFF seamless background; very large soft key 45 degrees from front-left; extremely soft low fill from front-right; weak rear-side rim light at roughly 30 to 50 percent of the key; subtle lower white reflector. The key light defines clean nylon form without local hotspots. Highlights are broad and low contrast. Preserve soft contactless product isolation with no floor, props or cast shadow.\n\nOutput one polished front product image only, 3:4 portrait, native 4K, with generous white margins and the garment occupying about ${job.scale}% of canvas height.`;
}

function gptPrompt(job) {
  return `Use case: product-mockup. Produce the final high-end white-background product image for ${job.id} in one pass. This is the second and FINAL model stage; the output must already be delivery quality and must not depend on cleanup or post-processing.\n\nReference authority is strict:\nImage 1 is the Nano Pro master and is the unique authority for final straight-on composition, scale, silhouette, hood-down outline, collar, body length, shoulder width, sleeve shape, chamber count and spacing, closures, pockets, trims, logos, labels, cuffs and hem. Preserve its product geometry exactly.\nImages 2 and 3 are REAL photographed shell close-ups and are the highest authority for final surface appearance: clean even dye, restrained nylon reflectance, narrow seam compression and natural small folds.\nImage 4 is the original real front product photo and controls exact base color, branding, closure and pocket facts.\nImages 5 and 6 are original real product views for construction verification only; do not include the wearer or pose.\n\nExact product: ${job.details}. ${job.hood}\n\nKeep the complete product structure from Image 1, but render the shell as a brand-new clean e-commerce sample. Each individual baffle must have an optically uniform base color at normal viewing scale. Do not add visible fabric noise or decorative texture. Do not create random local shadows, dirty gray haze, cloudy dye variation, mottling, marbling, watercolor blooms, suede character, chalkiness, speckles or repeating patterns. Do not copy any such artifact if it appears in a reference. Permit only: one broad physically continuous illumination gradient across the whole garment, narrow depressed quilting-line shadows, and a few short folds immediately adjacent to seams.\n\nMaintain strong but natural down loft. Every chamber is rounded and inflated, quilting lines are clearly separated and slightly compressed, and the garment keeps a crisp three-dimensional silhouette. Surface sheen is low to medium-low, soft and realistic, with no hard hotspots, plastic gloss, waxiness or metallic shine.\n\nLighting: pure #FFFFFF seamless background; very large soft 45-degree front-left key; ultra-soft low front-right fill; weak rear-side rim at 30 to 50 percent of key; subtle white reflector from below. Use broad low-contrast highlights, clean panel midtones and soft seam depth. No floor, cast shadow, mannequin, hanger, props, text overlays or extra objects.\n\nOutput exactly one centered, straight-on, fully closed, symmetrical front product image, 3:4 portrait, native 4K, with garment height about ${job.scale}% of canvas. Final appearance: clean premium children's outerwear catalog photography, realistic but controlled, no post-processing required.`;
}

function nanoPromptHoodDown(job) {
  return `Use case: product-mockup. Create a complete final-quality structure-and-material master for ${job.id}, reconstructed only from the supplied REAL product photographs. Do not include the child, mannequin, hanger or any body form.\n\nReference authority:\nImage 1 is the primary real front reference for exact color, silhouette, length, chamber layout, closures, pockets, trims, labels and branding.\nImage 2 is a REAL product view that shows the hood worn DOWN. It is the mandatory and highest authority for hood placement, attachment and folded-back volume. Transfer that hood-down state into the straight-on result while retaining the front construction from Image 1.\nImages 3 and 4 are real shell close-ups and are the highest authority for clean even surface finish and seam behavior.\nImage 5 is a real secondary view for side depth and construction.\nImage 6 is a real back or alternate view for construction verification.\nNo reference is a license to invent a different design.\n\nExact product: ${job.details}. ${job.hood}\n\nGenerate a centered, straight-on, fully closed and symmetrical white-background catalog product image. The hood-down state is non-negotiable: the stand collar remains the highest front element, and no tall hood cavity, oval opening or padded ring may appear above it. Preserve the real number and spacing of down chambers, correct pocket placement, hardware, logos and labels. The filling is full and resilient: each chamber has clear rounded inflation, while quilting lines remain narrow, depressed and visually distinct. The garment looks three-dimensional and well-shaped, not flat or overstuffed.\n\nSurface standard: newly manufactured, clean, evenly dyed high-density nylon. At normal catalog distance every individual baffle reads as one clean solid base color. Inside a panel, do not create random light/dark islands, cloudy patches, gray contamination, marbling, brushed grain, speckles or repeated noise. Tonal change is allowed only as one broad continuous lighting gradient across the whole garment, a narrow shadow at each quilting seam, and a few tiny folds immediately beside seams or tension points. Keep sheen restrained and realistic, never glossy, waxy or metallic.\n\nLighting: pure #FFFFFF seamless background; very large soft key 45 degrees from front-left; extremely soft low fill from front-right; weak rear-side rim at roughly 30 to 50 percent of the key; subtle lower white reflector. The key light defines clean nylon form without local hotspots. Highlights are broad and low contrast. No floor, props or cast shadow.\n\nOutput one polished front product image only, 3:4 portrait, native 4K, with generous white margins and garment height about ${job.scale}% of canvas.`;
}

function gptPromptFinal(job) {
  return `Use case: product-mockup. Produce the final delivery-quality white-background product image for ${job.id} in this single second-stage pass. No cleanup or post-processing will follow.\n\nStrict reference authority:\nImage 1 is the Nano Pro master. Preserve its straight-on composition, scale, body silhouette, collar, body length, shoulder width, sleeves, chamber count and spacing, closure, pockets, trims, logos, labels, cuffs and hem.\nImage 2 is a REAL product view showing the hood worn DOWN. It overrides Image 1 for hood state, hood position, attachment and folded-back volume only. If Image 1 has an upright hood opening, replace it with the low folded hood-down state of Image 2. The stand collar must remain the highest front element.\nImages 3 and 4 are REAL shell close-ups and are the highest authority for the final surface: clean even dye, restrained nylon reflectance, narrow seam compression and natural small folds.\nImage 5 is the original real front product photo and controls exact base color, branding, closure and pocket facts.\nImage 6 is an original real alternate view for construction verification only. Do not include the wearer or pose.\n\nExact product: ${job.details}. ${job.hood}\n\nSurface finish is a new premium e-commerce sample made from clean, evenly dyed high-density nylon. At normal product-view scale, every individual down chamber reads as one uniform base color without local dirty-looking shade variation. Do not add visible grain, decorative texture, gray haze, cloudy patches, marbling or speckles. Use only one broad continuous light gradient across the whole garment, narrow depressed shadows along quilting lines, and a few short folds immediately next to seams. Sheen is low to medium-low, soft and realistic.\n\nKeep strong natural down loft: chambers are rounded and inflated, quilting lines are clearly separated and slightly compressed, and the silhouette is crisp and three-dimensional. Do not flatten the filling and do not use hard glossy highlights.\n\nLighting: pure #FFFFFF seamless background; very large soft 45-degree front-left key; ultra-soft low front-right fill; weak rear-side rim at 30 to 50 percent of the key; subtle white reflector from below. Broad low-contrast highlights, clean panel midtones and soft seam depth. No floor, cast shadow, mannequin, hanger, props, text overlays or extra objects.\n\nOutput exactly one centered, straight-on, fully closed and symmetrical front product image, 3:4 portrait, native 4K, with garment height about ${job.scale}% of canvas. Final appearance: clean premium children's outerwear catalog photography.`;
}

function gptPromptSurfaceLocked(job) {
  return `Use case: product-mockup. Produce the final delivery-quality white-background product image for ${job.id} in this single second-stage pass. No cleanup or post-processing will follow.\n\nStrict authority:\nImage 1 is the Nano Pro master. Preserve its centered front composition, scale, body silhouette, collar, length, shoulders, sleeves, chamber count and spacing, closure, pockets, trims, logos, labels, cuffs, hem AND its clean even shell surface. Do not invent or amplify surface texture.\nImage 2 is a REAL product view showing the hood worn DOWN. It overrides Image 1 for hood state and folded-back hood volume only. If Image 1 has an upright hood cavity, replace only that hood state with the low hood-down state of Image 2; the stand collar remains the highest front element.\nImage 3 is a REAL shell close-up used only for exact color, low sheen and narrow seam compression. Do not enlarge close-up tonal variations onto full garment panels.\nImages 4 and 5 are original REAL product views for branding, closures, pockets and construction facts. Do not include the wearer or pose.\nImage 6 is the user's desired clean white-background catalog STYLE reference only. Copy its visually uniform panel rendering, restrained highlights and simple white backdrop, but never copy its garment design or color.\n\nExact product: ${job.details}. ${job.hood}\n\nSurface lock: keep every baffle interior as one clean, smooth, uniform midtone. Do not synthesize fabric grain and do not add local texture or multiple light/dark islands inside a panel. The final surface must be at least as clean and even as Image 1. Create 3D depth only through rounded chamber silhouettes, narrow depressed quilting channels, soft edge falloff and a weak rear rim light—not through cloudy shading on the fabric. Preserve realistic low-to-medium-low nylon sheen with one broad low-contrast highlight across the whole garment.\n\nThe down filling is full and resilient. Every chamber is rounded and inflated, quilting lines are clearly separated and slightly compressed, and the garment is crisp and well-shaped.\n\nLighting: pure #FFFFFF seamless background; one very large soft 45-degree front-left key covering the entire garment; ultra-soft front-right fill; weak rear-side rim at 30 to 50 percent of the key; subtle lower white reflector. Keep panel midtones even, highlights broad and weak, seam depth narrow and controlled. No floor, cast shadow, mannequin, hanger, props, text overlays or extra objects.\n\nOutput exactly one centered, straight-on, fully closed and symmetrical front product image, 3:4 portrait, native 4K, garment height about ${job.scale}% of canvas. Final appearance: clean premium children's outerwear catalog photography.`;
}

function gptPromptPreciseHood(job) {
  return `REFERENCE ORDER AND AUTHORITY:\n- Reference image 1 is the exact Nano Pro product master. It controls the complete garment, centered front composition, scale, body silhouette, collar, length, shoulders, sleeves, chamber count and spacing, closure, pockets, trims, logos, labels, cuffs, hem, shell material, clean even surface, down volume, lighting and white background.\n- Reference image 2 is a REAL product photograph that provides only the hood-worn-DOWN construction, attachment and folded-back volume. It must not control the camera angle, body shape, color, material, lighting, surface texture, branding, pockets or any other exterior detail.\n\nMake one precise localized construction edit to reference image 1: change only the hood state so the attached hood is fully DOWN behind the stand collar and shoulders, following the real folded-back construction shown in reference image 2. ${job.hood}\n\nKeep absolutely everything else from reference image 1 unchanged: exact product ${job.id}; ${job.details}; framing, scale, perspective, collar, shoulders, sleeves, body silhouette, chamber count, quilting-line positions, seam compression, pocket geometry, closure, hardware, sleeve patch, logos, labels, cuffs, hem, base color, down loft, highlights, shadows and pure #FFFFFF background.\n\nCRITICAL SURFACE LOCK: preserve the clean, even shell surface of reference image 1. Do not regenerate, restyle, relight, retexture, recolor, denoise or enhance any exterior panel. Do not add fabric grain, microtexture, local shade variation, gray haze, cloudy patches, marbling, speckles, stains or extra wrinkles. Panel interiors remain smooth and uniform. Preserve the existing broad soft light and only the existing narrow seam shadows.\n\nThe final garment remains full and three-dimensional, with rounded inflated chambers and clearly depressed quilting lines exactly as in reference image 1. The only visible change is that the hood is lowered behind the collar.\n\nPremium white-background children's outerwear catalogue photograph. No person, mannequin, hanger, props, text overlay or watermark. Output one straight-on 3:4 native 4K front product image only.`;
}

function nanoPromptTwoImages(job) {
  return `Use case: product-mockup. Reconstruct one complete final-quality white-background product master for ${job.id} from exactly two REAL references.\n\nReference image 1 is the complete product authority: preserve the exact garment color, silhouette, length, shoulder and sleeve shape, number and spacing of down chambers, quilting lines, closure, pockets, hardware, trims, logos, labels, cuffs, hem, nylon finish and down volume. Remove only the wearer and pose.\nReference image 2 is a tight hood detail. It controls only the hood-worn-DOWN position, attachment, folded-back volume and any visible inner-lining color/material. Transfer that hood state into the straight-on result. It must not alter the body construction or surface of reference image 1.\n\nExact product: ${job.details}. ${job.hood}\n\nCreate a centered straight-on, fully closed and symmetrical garment with no person, body form, mannequin or hanger. The hood-down state is mandatory: the stand collar is the highest front element; the hood lies low behind the collar and shoulders rather than forming a tall opening. Preserve all factual product details from reference image 1.\n\nRender brand-new, clean, evenly dyed high-density nylon. Each down chamber has a visually uniform base color and a quiet smooth interior. Use realistic restrained low-to-medium-low sheen. Create dimensionality with full rounded down loft, narrow depressed quilting channels, soft edge falloff and a weak rear rim—not with random local shading. Keep quilting lines crisp and clearly separated.\n\nLighting: pure #FFFFFF seamless background; one very large soft 45-degree front-left key covering the entire garment; ultra-soft front-right fill; weak rear-side rim at 30 to 50 percent of the key; subtle lower white reflector. Broad weak highlights, clean panel midtones, narrow seam shadows.\n\nNo cloudy patches, stains, marbling, speckles, visible weave, decorative grain, waxiness, plastic gloss, floor, cast shadow, props, text overlay or watermark. Output one 3:4 native 4K front product image, garment height about ${job.scale}% of canvas.`;
}

function nanoPromptHoodTextOnly(job) {
  return `Use case: product-mockup. Reference image 1 is the exact approved ${job.id} product master. Preserve the complete garment, straight-on composition, scale, pale light-sea-blue color, silhouette, shoulders, sleeves, down-chamber count and spacing, quilting lines, center zipper, vertical zip pockets, black mountain Since 1999 chest mark, black inner cuffs, hem, clean even nylon surface, restrained sheen, down loft, lighting and pure white background.\n\nMake exactly one localized construction change: collapse the attached hood fully DOWN behind the stand collar and shoulders. The hood must look unworn and folded back by gravity. From the front, show only a low shallow pale-blue crescent behind the collar, no higher than the shoulder line. The padded stand collar is the highest visible front element. There must be NO tall oval hood opening, NO open hood cavity, NO ring around the neck, NO hood crown above the collar, and NO long side flaps hanging over the shoulders or chest.\n\nDo not regenerate, redesign, relight, retexture or recolor the body. Keep every exterior baffle interior smooth, clean and uniformly dyed, with only the existing broad soft illumination and narrow depressed seam shadows. No cloudy patches, gray haze, stains, marbling, grain, speckles, extra wrinkles, person, mannequin, hanger, props, floor, cast shadow, text overlay or watermark.\n\nOutput exactly one native 4K 3:4 straight-on white-background catalog image. The only visible change from reference image 1 is the hood folded completely down behind the collar.`;
}

function nanoPromptColorAndClosedHood(job) {
  return `Use case: precise-object-edit. Produce the corrected delivery-quality white-background catalog image for ${job.id} from exactly two references.\n\nReference image 1 is the edit target and controls the complete straight-on product geometry, composition, scale, silhouette, body length, shoulders, sleeves, down-chamber count and spacing, quilting lines, center zipper, vertical zip pockets, black mountain Since 1999 chest mark, black inner cuffs, hem, clean even nylon surface, down loft, soft studio lighting and pure white background.\nReference image 2 is the original REAL product photograph and is the exclusive authority for the true light-sea-blue base color and the correctly CLOSED/FASTENED hood-to-collar construction. Match its fresh pale mint-leaning light sea blue under neutral white studio light. Do not make the garment gray, silver, desaturated, icy white or lavender.\n\nMake only two corrections to image 1:\n1. Correct the entire shell and matching zipper to the exact real light-sea-blue hue from image 2, keeping one clean uniform dye color across all panels.\n2. Keep the hood DOWN behind the collar, but fully fasten and close both hood attachment sides exactly like the real garment. Remove all loose open flaps, exposed snap faces, dangling attachment tabs and exposed side zippers. The closed padded collar remains the highest front element; the hood appears only as one neat low continuous folded crescent behind it. Do not create a tall hood cavity or upright ring.\n\nPreserve everything else from image 1. Do not change the product design, logo, pocket geometry, chamber layout, quilting positions, sleeve shape, cuffs, hem, proportions, framing or white background. Maintain a brand-new clean evenly dyed high-density nylon surface, restrained low sheen, rounded inflated chambers and narrow depressed quilting channels. No cloudy patches, gray haze, stains, marbling, grain, speckles, extra wrinkles, person, mannequin, hanger, props, floor, cast shadow, text overlay or watermark.\n\nOutput exactly one native 4K 3:4 straight-on catalog image.`;
}

function nanoPromptRealRebuild(job) {
  return `Use case: product-mockup. Reconstruct one delivery-quality white-background product image for ${job.id} using only two REAL photographs of the same light-sea-blue garment. Do not use any previously generated image as product authority.\n\nReference image 1 is the mandatory and highest authority for the exact front design: true pale mint-leaning light-sea-blue color, short hip-length proportions, shoulder and sleeve shape, exact horizontal quilting-line count and vertical positions, exact down-baffle heights, matching center zipper, exact two long vertical matching-color zip pockets and their positions, black mountain Since 1999 chest mark, black inner cuffs and hem. Remove the child and pose but preserve the photographed garment facts exactly.\nReference image 2 is a real three-quarter view of the same garment. Use it only to verify the vertical zip-pocket construction, side depth, hood attachment, collar thickness, restrained nylon sheen and natural down volume. Do not copy the body pose.\n\nCreate a centered, straight-on, fully closed, symmetrical garment with no child, person, mannequin, hanger or body form. Reconstruct the original quilting map exactly from image 1: same number of horizontal seams, same spacing and same baffle heights across chest, torso and sleeves. Do not add, remove, merge, split, raise or lower any quilting line. Restore both real long vertical zip pockets exactly as photographed; do not turn them into welt pockets, hidden slits, diagonal pockets or decorative seams.\n\nThe attached hood is DOWN behind the padded stand collar but remains fully attached and completely fastened at both sides. Show no loose open flaps, no exposed snap faces, no dangling tabs and no exposed attachment zipper. The fastened hood may appear only as a neat low continuous folded layer behind the collar; the collar is the highest front element. No tall hood cavity or upright ring.\n\nColor lock: match image 1's real fresh light-sea-blue exactly under neutral studio light. It must not become gray, silver, icy white, lavender or desaturated. Render clean, evenly dyed high-density nylon with restrained low-to-medium-low sheen. Every real down chamber is full and rounded; the true quilting channels are narrow, depressed and crisp. Use only a broad soft 45-degree key, very soft fill, weak rear rim and subtle lower reflector on pure #FFFFFF.\n\nNo invented hardware, no circular sleeve patch, no changed logo, no cloudy patches, gray haze, stains, marbling, grain, speckles, excessive gloss, extra wrinkles, floor, cast shadow, props, text overlay or watermark. Output exactly one native 4K 3:4 catalog image with garment height about ${job.scale}% of canvas.`;
}

function nanoPromptRealT6029(job) {
  return `Use case: product-mockup. Reconstruct one delivery-quality white-background product image for ${job.id} using only two REAL photographs of this exact garment. Do not use any generated garment as authority.\n\nReference image 1 is the mandatory and highest authority for the exact front product: true cool very-light gray color, short hip-length technical silhouette, shoulder and sleeve shape, exact horizontal quilting-line count and vertical positions, exact baffle heights, black center zipper, two long vertical black zip pockets and their exact locations, circular gray sleeve patch, black inner cuffs and straight hem. Remove the child and pose while preserving every garment fact.\nReference image 2 is a real three-quarter view of the same garment. It verifies pocket zipper construction, sleeve patch, side depth, hood attachment, collar thickness, restrained technical-nylon finish and natural down volume. It must not change the front layout.\n\nCreate one centered, straight-on, fully closed and symmetrical garment with no child, person, mannequin, hanger or body form. Reproduce the real quilting map exactly from image 1: same number of horizontal seams, same spacing and same baffle heights across torso and sleeves. Do not add, remove, merge, split or move quilting lines. Both black pocket zippers must be long, vertical, symmetrical and exactly positioned as photographed; do not turn them into welt pockets, hidden slits or diagonal pockets. Preserve the black center zipper and circular gray sleeve patch. No chest logo.\n\nThe attached padded hood remains fully connected and fastened, but hangs DOWN behind the high collar and shoulders. From the front it is a low folded contour only. No loose attachment flaps, exposed snaps, dangling tabs, upright hood crown, tall oval opening or padded ring above the collar.\n\nColor and material: match the original cool very-light gray exactly; do not make it pure white, beige, blue or metallic silver. Brand-new clean evenly dyed high-density technical nylon, restrained low-to-medium-low sheen. Keep the real controlled down volume while making every existing chamber clearly rounded and resilient; quilting channels are narrow, depressed and crisp. Use a very large soft 45-degree key, ultra-soft fill, weak rear rim and subtle lower reflector on pure #FFFFFF.\n\nNo invented hardware, changed pockets, changed quilting, changed patch, cloudy panels, gray dirt haze, stains, marbling, grain, speckles, excessive gloss, extra wrinkles, floor, cast shadow, props, text overlay or watermark. Output exactly one native 4K 3:4 catalog image with garment height about ${job.scale}% of canvas.`;
}

function gptStructureT6029(job) {
  return `Use case: product-mockup. Build one exact straight-on STRUCTURE MASTER for ${job.id} from the single supplied REAL front photograph. No person, child, mannequin, hanger or body form.\n\nImage 1 is the unique authority for the complete garment: cool very-light gray short technical puffer, black center zipper, two long vertical black pocket zippers, gray circular sleeve patch, black inner cuffs, shoulder geometry, hem and proportions. Remove only the child and worn pose.\n\nCOUNT AND STRAIGHTEN THE REAL QUILTING. The front torso below the shoulder/yoke has exactly TWO main full-width quilting channels, dividing it into THREE tall broad down chambers. Both channels must be perfectly HORIZONTAL straight lines running continuously from the left side seam to the center zipper and from the center zipper to the right side seam at matching heights. Never draw a diagonal, slanted, curved, broken or partial torso quilting line. Do not add a third or fourth channel. The hem construction line is not an extra baffle seam. Each sleeve has exactly THREE horizontal quilting channels, dividing it into FOUR broad sleeve chambers.\n\nBoth pocket openings are long, straight, VERTICAL black zippers near the side body, with the real top and bottom endpoints. No diagonal pockets, hidden welt pockets or extra pocket seams. The center zipper is one black zipper with the real simple pull; no two-way ring pull. Keep the circular gray sleeve patch on the same upper sleeve and keep the chest blank.\n\nThe attached hood stays fully fastened but is folded completely DOWN behind the high collar and shoulders. Only a low shallow gray hood contour appears behind the collar. No upright crown, tall oval cavity, padded ring, loose flaps, exposed snaps, tabs or attachment zipper.\n\nCreate a centered straight-on pure-white-background structure image. Use clean uniform gray panels with no cloudy shading. Make the three torso chambers and four sleeve chambers clearly rounded but controlled, with narrow depressed horizontal channels. Do not invent details. Output exactly one native 4K 3:4 image with garment height about ${job.scale}% of canvas.`;
}

function nanoFinalT6029Clean(job) {
  return `Use case: precise-object-edit. Render the final delivery-quality white-background product image for ${job.id} from exactly two references.\n\nImage 1 is the approved STRUCTURE MASTER and is the absolute authority for the centered front composition, scale, silhouette, low folded and fully fastened hood, high collar, shoulder lines, exact TWO main horizontal front-torso quilting channels, exact THREE sleeve quilting channels, black center zipper, two long vertical black pocket zippers, circular gray sleeve patch, cuffs and hem. Do not move, add, remove, curve or redesign any structure.\nImage 2 is a REAL close-up photograph of the same garment. Use it only for the exact cool very-light gray color, clean evenly dyed technical-nylon surface, restrained low sheen, real zipper finish, sleeve-patch detail, narrow seam compression and natural down response. Do not copy its camera angle or worn pose.\n\nReplace the cloudy rendering of image 1 with a brand-new clean uniform shell. Each of the THREE broad torso chambers must read as one continuous even cool very-light gray base color with no random light/dark islands. Increase the down loft inside each existing chamber so it is visibly rounded, resilient and softly convex, while keeping every approved quilting channel in its exact position. Sleeves are similarly full and rounded within their four approved chambers. Create depth only with broad continuous soft curvature, narrow depressed seam shadows, soft edge falloff and a weak rim light.\n\nLighting: pure #FFFFFF seamless background; very large 45-degree soft key; ultra-soft low fill; weak rear-side rim at 30 to 50 percent of key; subtle lower white reflector. Highlights are broad and weak, never glossy.\n\nNo gray dirt haze, cloudy patches, mottling, marbling, visible grain, speckles, stains, waxiness, plastic gloss, extra wrinkles, flat filling, changed hood, changed quilting, changed pockets, changed zippers, changed patch, person, mannequin, hanger, props, floor, cast shadow, text overlay or watermark. Output exactly one native 4K 3:4 final product image with garment height about ${job.scale}% of canvas.`;
}

function nanoFinalT6029H1(job) {
  return `Use case: product-mockup. Produce the final high-end white-background product image for ${job.id} from exactly two references.\n\nImage 1 is the approved unique STRUCTURE MASTER and controls every factual detail: centered front composition, scale, short technical silhouette, low folded and fully fastened hood, high collar, shoulder geometry, exactly TWO main horizontal torso quilting channels below the yoke, exactly THREE sleeve quilting channels, black center zipper, two long vertical black pocket zippers, circular gray sleeve patch, black inner cuffs and hem. Preserve this geometry exactly.\nImage 2 is a STYLE-ONLY reference for strong rounded down loft, clearly depressed quilting channels, clean smooth panel rendering, soft 3D edge falloff and premium white-background lighting. Never copy its garment design, two-tone colors, logo, pocket shape, zipper, chamber count, hood shape or proportions.\n\nRender image 1's exact garment in its real cool very-light gray. Inflate every approved chamber to the full resilient volume quality of image 2: each chamber is softly convex with a clear central bulge and narrow compressed boundaries, while all seams remain in their exact approved positions. The garment must look genuinely down-filled, puffy, dimensional and well-shaped, not flat.\n\nSurface: brand-new clean evenly dyed high-density technical nylon. Every panel interior reads as one continuous uniform cool very-light gray. Use one broad weak highlight across the garment, soft edge darkening and narrow seam shadows only. Pure #FFFFFF seamless background; large 45-degree soft key; ultra-soft fill; weak rear rim; subtle lower reflector.\n\nNo cloudy gray haze, dirt, mottling, marbling, grain, speckles, stains, excessive gloss, flat filling, changed hood, extra quilting, moved quilting, changed zippers, changed pockets, changed sleeve patch, copied black shoulder color, copied logo, person, mannequin, hanger, props, floor, cast shadow, text overlay or watermark. Output exactly one native 4K 3:4 final image with garment height about ${job.scale}% of canvas.`;
}

function gptStructureT6029V3(job) {
  return `Use case: product-mockup. Reconstruct one exact straight-on STRUCTURE MASTER for ${job.id} from the supplied high-resolution REAL front crop. Remove only the child and worn pose; preserve the actual garment construction.\n\nThe real front has TWO distinctive shallow chevron quilting seams across the torso. Each seam is NOT horizontal: on both left and right halves it rises gently inward toward the black center zipper, so the two halves meet at the zipper as a shallow upward peak shaped like ∧. Copy both real seam paths, heights, slope angles and spacing exactly from the photo. Do not straighten them, curve them downward, add horizontal rows, add a yoke row, or invent extra torso quilting. The panels between these two real shallow-∧ seams are the original broad technical down zones.\n\nPreserve the actual sleeve quilting separately: copy every visible sleeve seam from the photo at its real height and gentle angle. Do not force sleeve seams to align with the torso chevrons. Preserve the raglan shoulder construction seams.\n\nKeep the exact cool very-light gray short silhouette, black center zipper with simple pull, two long vertical black pocket zippers with their real endpoints, circular gray upper-sleeve patch, blank chest, black inner cuffs and straight hem. The attached hood remains fully fastened and folds behind the high collar as in the real product, without loose tabs or exposed attachment hardware. Keep it low and natural, not a tall standing oval.\n\nCreate a centered straight-on symmetrical white-background garment with no person, mannequin or hanger. Use a simple clean uniform surface and controlled rounded down volume so the seam geometry is unmistakable. No cloudy dirt, invented hardware, extra quilting, altered pockets, altered patch, two-way ring pull, text overlay or watermark. Output exactly one native 4K 3:4 image with garment height about ${job.scale}% of canvas.`;
}

function nanoFinalT6029V3(job) {
  return `Use case: product-mockup. Produce the final delivery-quality white-background image for ${job.id} from exactly two references.\n\nImage 1 is the approved unique STRUCTURE MASTER. Preserve every factual detail exactly: composition, scale, silhouette, hood and collar, raglan shoulders, the exact TWO shallow ∧-shaped torso quilting seams whose left and right halves rise toward the center zipper, all sleeve seams and their real angles, black center zipper, two long vertical black pocket zippers, circular gray sleeve patch, black inner cuffs and hem. Never straighten, move, add, remove or redraw a seam.\nImage 2 is STYLE ONLY for premium rounded down loft, narrow depressed stitching, clean even panel rendering, restrained nylon sheen, soft 3D edge falloff and white-background lighting. Never copy its design, two-tone color, logo, pocket shape, chamber count, hood shape or proportions.\n\nRender the exact garment from image 1 in its real cool very-light gray. Increase down loft inside the existing irregular broad zones without changing their boundaries: soft convex inflation, full resilient filling and clearly depressed authentic seam channels. The technical puffer remains clean and structured rather than overstuffed. Every panel interior is one continuous evenly dyed base color.\n\nLighting: pure #FFFFFF; very large soft key 45 degrees front-left; ultra-soft fill; weak rear-side rim; subtle lower reflector. Broad weak highlights, no hard shine.\n\nNo cloudy gray haze, dirt, mottling, marbling, grain, speckles, stains, excessive gloss, flat filling, horizontal replacement seams, extra rows, changed hood, changed zippers, changed pockets, changed sleeve patch, copied black shoulder color, copied logo, person, mannequin, hanger, props, floor, cast shadow, text overlay or watermark. Output exactly one native 4K 3:4 final image with garment height about ${job.scale}% of canvas.`;
}

function gptStructureT6029V4(job) {
  return `Use case: product-mockup. Reconstruct one exact straight-on STRUCTURE MASTER for gray ${job.id} from exactly two REAL photographs of the same style. Remove only the child and worn pose.\n\nImage 1 is the gray-color authority for the exact cool very-light gray, black center zipper, two long vertical black pocket zippers, circular gray sleeve patch, black inner cuffs, hood, collar, shoulder construction, short silhouette and hem. Image 2 is the same garment style in blue and is supplied only because its quilting stitches are easier to see. It is the mandatory authority for the front stitching count, angle, spacing and endpoints. Never transfer blue color.\n\nCRITICAL COUNT: EACH front half has exactly FOUR diagonal quilting stitch segments. Left half = four segments. Right half = four segments. Total visible front segments = EIGHT. At every level, the matching left and right segments rise gently inward and meet the black center zipper at the same higher point, forming exactly FOUR shallow upward chevrons shaped ∧ across the front. From top to bottom: chevron 1 at upper chest, chevron 2 at mid chest, chevron 3 around the pocket zone, chevron 4 above the lower hem zone. These four chevrons divide the front into FIVE layered padded zones. Copy their real shallow slopes, spacing and endpoints from image 2.\n\nDo not output two chevrons. Do not output horizontal lines. Do not omit the lower two chevrons. Do not add a fifth chevron. Do not connect a front chevron into an incorrect sleeve band. Copy the sleeve quilting separately from the real photos.\n\nPreserve all gray-product facts from image 1: long vertical black pocket zippers, simple black center zipper pull, circular gray upper-sleeve patch, blank chest, black inner cuffs and straight hem. The attached hood remains fully fastened and folds naturally behind the high collar, with no loose tabs or attachment hardware.\n\nCreate a centered straight-on symmetrical white-background garment with no person, mannequin or hanger. Use a simple clean uniform gray surface and controlled rounded down volume so all eight front stitch segments are easy to verify. No cloudy dirt, invented hardware, altered pockets, altered patch, two-way ring pull, text overlay or watermark. Output exactly one native 4K 3:4 image with garment height about ${job.scale}% of canvas.`;
}

function nanoFinalT6029V4(job) {
  return `Use case: product-mockup. Produce the final delivery-quality white-background gray ${job.id} from exactly two references.\n\nImage 1 is the approved STRUCTURE MASTER and is absolute authority for all geometry and product facts. Preserve exactly FOUR diagonal stitch segments on the left front half and FOUR on the right front half, paired into exactly FOUR shallow upward ∧ chevrons at the center zipper. Preserve their count, slopes, spacing and endpoints; all sleeve seams; hood and collar; raglan shoulders; black center zipper; two long vertical black pocket zippers; circular gray sleeve patch; black inner cuffs and hem.\nImage 2 is STYLE ONLY for premium rounded down loft, narrow depressed stitching, clean even panel rendering, restrained nylon sheen, soft 3D edge falloff and white-background lighting. Never copy its design, colors, logo, pocket shape, seam count, hood shape or proportions.\n\nRender the approved garment in its real cool very-light gray. Inflate all FIVE front padded zones created by the four chevrons so each is softly convex and resilient, while the eight stitch segments remain narrow, depressed and in their exact positions. Keep technical controlled volume, not flat and not overstuffed. Every zone interior is one clean continuous evenly dyed color.\n\nPure #FFFFFF background; very large soft 45-degree key; ultra-soft fill; weak rear-side rim; subtle lower reflector. Broad weak highlights only.\n\nNo missing chevron, no two-line simplification, no horizontal replacement lines, no extra fifth chevron, no cloudy gray haze, dirt, mottling, grain, speckles, excessive gloss, changed hood, changed zippers, changed pockets, changed sleeve patch, copied two-tone design, copied logo, person, mannequin, hanger, props, floor, cast shadow, text overlay or watermark. Output exactly one native 4K 3:4 final image with garment height about ${job.scale}% of canvas.`;
}

function gptStructurePrompt(job) {
  return `Use case: product-mockup. Build one accurate straight-on white-background STRUCTURE MASTER for ${job.id} from exactly two references.\n\nImage 1 is the real complete product authority for color, silhouette, length, shoulders, sleeves, down-chamber count and spacing, quilting lines, closure, pockets, hardware, trims, logos, labels, cuffs and hem. Remove the wearer and pose but preserve the actual garment.\nImage 2 is a tight hood-detail reference. It controls only the hood-worn-DOWN position, attachment, folded-back volume and visible inner-lining color.\n\nExact product: ${job.details}. ${job.hood}\n\nCreate one centered, straight-on, fully closed and symmetrical product with no person, mannequin or hanger. The hood must lie DOWN behind the stand collar and shoulders; the collar is the highest front element and no tall hood opening is allowed. Preserve all product details and produce full rounded down chambers with clearly depressed quilting lines.\n\nPure #FFFFFF background, large soft 45-degree key, soft fill, weak rear rim and subtle lower reflector. Keep the surface simple and even because a second model will perform the final material rendering. No props, floor, cast shadow, text overlay or watermark. Output one 3:4 native 4K image with garment height about ${job.scale}% of canvas.`;
}

function nanoFinalPrompt(job) {
  return `Use case: product-mockup. Render the final delivery-quality product image for ${job.id} from exactly two references. This is the second and FINAL model stage; no cleanup or post-processing will follow.\n\nImage 1 is the unique structure master. Preserve its centered front composition, scale, silhouette, hood-down outline, stand collar, length, shoulders, sleeves, down-chamber count and spacing, quilting-line positions, closure, pockets, hardware, trims, logos, labels, cuffs and hem exactly.\nImage 2 is the tight real hood detail. Use it only to verify the hood remains DOWN and to preserve any visible inner-lining color/material. It must not alter the body surface or construction.\n\nExact product: ${job.details}. ${job.hood}\n\nFinal material: brand-new clean high-density nylon with even dye and restrained low-to-medium-low sheen. Each baffle interior is one visually uniform base color with a smooth quiet surface. Build 3D depth through full rounded down loft, a crisp silhouette, narrow depressed quilting channels, soft edge falloff and weak rim light. Do not create depth with random local shade variation.\n\nLighting: pure #FFFFFF seamless background; one very large soft 45-degree front-left key covering the entire garment; ultra-soft front-right fill; weak rear-side rim at 30 to 50 percent of key; subtle lower white reflector. Broad weak highlights, clean panel midtones and narrow controlled seam shadows.\n\nNo cloudy patches, stains, marbling, speckles, visible weave, decorative grain, waxiness, plastic gloss, extra wrinkles, person, mannequin, hanger, floor, cast shadow, props, text overlay or watermark. Output exactly one straight-on 3:4 native 4K final product image with garment height about ${job.scale}% of canvas.`;
}

function nanoFinalOneMasterPrompt(job) {
  return `Use case: product-mockup. Render the final delivery-quality product image for ${job.id} from one exact structure master. This is the second and FINAL model stage; no cleanup or post-processing will follow.\n\nReference image 1 is the complete and unique product master. Preserve its centered straight-on composition, scale, silhouette, hood and collar geometry, hood-down state, length, shoulders, sleeves, down-chamber count and spacing, every quilting-line position, fully closed center closure, pocket geometry, hardware, trims, logos, labels, cuffs and hem exactly. Do not open, split, duplicate or redesign the zipper/placket. Do not move or reshape the hood, collar, pockets or chambers.\n\nExact product: ${job.details}. ${job.hood}\n\nChange only the final rendering quality: brand-new clean high-density nylon with even dye and restrained low-to-medium-low sheen. Every baffle interior is one visually uniform base color with a smooth quiet surface. Preserve and strengthen the existing full rounded down loft and narrow depressed quilting channels without moving any seam. Create 3D depth through the existing chamber curvature, crisp silhouette, soft edge falloff and weak rim light—not random local shade variation.\n\nLighting: pure #FFFFFF seamless background; one very large soft 45-degree front-left key covering the entire garment; ultra-soft front-right fill; weak rear-side rim at 30 to 50 percent of key; subtle lower white reflector. Broad weak highlights, clean panel midtones, narrow controlled seam shadows.\n\nNo structural change, no cloudy patches, stains, marbling, speckles, visible weave, decorative grain, waxiness, plastic gloss, extra wrinkles, person, mannequin, hanger, floor, cast shadow, props, text overlay or watermark. Output exactly one straight-on 3:4 native 4K final product image with garment height about ${job.scale}% of canvas.`;
}

async function readManifest() {
  try { return JSON.parse(await fs.readFile(manifestPath, 'utf8')); }
  catch {
    return {
      provider: 'Kie.ai',
      workflow: 'direct two-model only: Nano Banana Pro real-photo master -> GPT Image 2 final',
      policy: 'no generated structure references, no blueprint, no visual post-processing, no third model stage',
      startedAt: new Date().toISOString(),
      jobs: [],
    };
  }
}

async function stageImages(job, manifest) {
  const refDir = path.join(sourceRefsRoot, job.id);
  if (stage === 'nano') {
    return Promise.all([
      localImage(path.join(refDir, '02-original-front.jpg'), 'product', 'front'),
      localImage(path.join(runRoot, 'hood-details', `${job.id}-hood-detail.jpg`), 'construction', 'detail'),
    ]);
  }
  if (stage === 'nano-real-rebuild') {
    return Promise.all([
      localImage(path.join(sourceRefsRoot, job.id, '20260629-雪中飞- 397.jpg'), 'product', 'front'),
      localImage(path.join(sourceRefsRoot, job.id, '20260629-雪中飞- 410.jpg'), 'construction', 'detail'),
    ]);
  }
  if (stage === 'nano-real-t6029') {
    return Promise.all([
      localImage(path.join(sourceRefsRoot, job.id, '02-original-front.jpg'), 'product', 'front'),
      localImage(path.join(sourceRefsRoot, job.id, '05-original-secondary.jpg'), 'construction', 'detail'),
    ]);
  }
  if (stage === 'gpt-structure-t6029') {
    return Promise.all([localImage(path.join(sourceRefsRoot, job.id, '02-original-front.jpg'), 'product', 'front')]);
  }
  if (stage === 'gpt-structure-t6029-v3') {
    return Promise.all([localImage(path.join(runRoot, job.id, 'reference-front-crop.jpg'), 'product', 'front')]);
  }
  if (stage === 'gpt-structure-t6029-v4') {
    return Promise.all([
      localImage(path.join(runRoot, job.id, 'reference-front-crop.jpg'), 'product', 'front'),
      localImage(path.join(runRoot, job.id, 'reference-blue-four-stitches.jpg'), 'construction', 'detail'),
    ]);
  }
  if (stage === 'nano-final-t6029-v4') {
    const structureRecord = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'gpt-structure-t6029-v4' && item.state === 'success' && item.output?.resultUrl);
    if (!structureRecord) throw new Error(`${job.id} has no successful GPT T-6029 V4 structure result URL`);
    return Promise.all([
      remoteImage(structureRecord.output.resultUrl, 'product', 'front'),
      localImage(cleanStyleReference, 'style', 'detail'),
    ]);
  }
  if (stage === 'nano-final-t6029-v3') {
    const structureRecord = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'gpt-structure-t6029-v3' && item.state === 'success' && item.output?.resultUrl);
    if (!structureRecord) throw new Error(`${job.id} has no successful GPT T-6029 V3 structure result URL`);
    return Promise.all([
      remoteImage(structureRecord.output.resultUrl, 'product', 'front'),
      localImage(cleanStyleReference, 'style', 'detail'),
    ]);
  }
  if (stage === 'nano-final-t6029') {
    const structureRecord = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'gpt-structure-t6029' && item.state === 'success' && item.output?.resultUrl);
    if (!structureRecord) throw new Error(`${job.id} has no successful GPT T-6029 structure result URL`);
    return [remoteImage(structureRecord.output.resultUrl, 'product', 'front')];
  }
  if (stage === 'nano-final-t6029-clean') {
    const structureRecord = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'gpt-structure-t6029' && item.state === 'success' && item.output?.resultUrl);
    if (!structureRecord) throw new Error(`${job.id} has no successful GPT T-6029 structure result URL`);
    return Promise.all([
      remoteImage(structureRecord.output.resultUrl, 'product', 'front'),
      localImage(path.join(sourceRefsRoot, job.id, '03-real-material-front.jpg'), 'material', 'detail'),
    ]);
  }
  if (stage === 'nano-final-t6029-h1') {
    const structureRecord = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'gpt-structure-t6029' && item.state === 'success' && item.output?.resultUrl);
    if (!structureRecord) throw new Error(`${job.id} has no successful GPT T-6029 structure result URL`);
    return Promise.all([
      remoteImage(structureRecord.output.resultUrl, 'product', 'front'),
      localImage(cleanStyleReference, 'style', 'detail'),
    ]);
  }
  if (stage === 'gpt-structure') {
    return Promise.all([
      localImage(path.join(refDir, '02-original-front.jpg'), 'product', 'front'),
      localImage(path.join(runRoot, 'hood-details', `${job.id}-hood-detail.jpg`), 'construction', 'detail'),
    ]);
  }
  if (stage === 'nano-final') {
    const structureRecord = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'gpt-structure' && item.state === 'success' && item.output?.resultUrl);
    if (!structureRecord) throw new Error(`${job.id} has no successful GPT structure result URL; run gpt-structure first`);
    return [remoteImage(structureRecord.output.resultUrl, 'product', 'front')];
  }
  const nanoRecord = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === 'nano' && item.state === 'success' && item.output?.resultUrl);
  if (!nanoRecord) throw new Error(`${job.id} has no successful Nano result URL; run Nano first`);
  if (stage === 'nano-hood-text') {
    return [remoteImage(nanoRecord.output.resultUrl, 'product', 'front')];
  }
  if (stage === 'nano-color-hood-closed') {
    return Promise.all([
      localImage(path.join('D:\\workspace\\BJ-studio\\output\\flatlay-one-by-one-20260806', job.id, `${job.id}_确认候选_01.jpg`), 'product', 'front'),
      localImage(path.join(sourceRefsRoot, job.id, '20260629-雪中飞- 397.jpg'), 'product', 'front'),
    ]);
  }
  if (stage === 'nano-hood-side') {
    return Promise.all([
      remoteImage(nanoRecord.output.resultUrl, 'product', 'front'),
      localImage(path.join(sourceRefsRoot, job.id, '20260629-雪中飞- 479.jpg'), 'construction', 'detail'),
    ]);
  }
  return Promise.all([
    remoteImage(nanoRecord.output.resultUrl, 'product', 'front'),
    localImage(path.join(runRoot, 'hood-details', `${job.id}-hood-detail.jpg`), 'construction', 'detail'),
  ]);
}

await Promise.all([runRoot, promptsRoot].map(directory => fs.mkdir(directory, { recursive: true })));
const manifest = await readManifest();
async function saveManifest() {
  manifest.updatedAt = new Date().toISOString();
  await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
}

async function runJob(job) {
  let record = [...manifest.jobs].reverse().find(item => item.id === job.id && item.stage === stage);
  if (record && args.retry === 'true' && ['fail', 'failed', 'error'].includes(record.state)) record = null;
  if (record && args.force === 'true') record = null;
  const outputDir = path.join(runRoot, job.id, stage);
  await fs.mkdir(outputDir, { recursive: true });
  const prompt = stage === 'nano'
    ? nanoPromptTwoImages(job)
    : stage === 'gpt-structure-t6029-v4'
      ? gptStructureT6029V4(job)
    : stage === 'nano-final-t6029-v4'
      ? nanoFinalT6029V4(job)
    : stage === 'gpt-structure-t6029-v3'
      ? gptStructureT6029V3(job)
    : stage === 'nano-final-t6029-v3'
      ? nanoFinalT6029V3(job)
    : stage === 'nano-final-t6029-h1'
      ? nanoFinalT6029H1(job)
    : stage === 'nano-final-t6029-clean'
      ? nanoFinalT6029Clean(job)
    : stage === 'gpt-structure-t6029'
      ? gptStructureT6029(job)
    : stage === 'nano-final-t6029'
      ? nanoFinalOneMasterPrompt(job)
    : stage === 'nano-real-t6029'
      ? nanoPromptRealT6029(job)
    : stage === 'nano-real-rebuild'
      ? nanoPromptRealRebuild(job)
    : stage === 'nano-color-hood-closed'
      ? nanoPromptColorAndClosedHood(job)
    : stage === 'nano-hood-text'
      ? nanoPromptHoodTextOnly(job)
    : stage === 'gpt-structure'
      ? gptStructurePrompt(job)
      : stage === 'nano-final'
        ? nanoFinalOneMasterPrompt(job)
        : gptPromptPreciseHood(job);
  const promptFile = path.join(promptsRoot, `${job.id}-${stage}.txt`);
  await fs.writeFile(promptFile, `${prompt}\n`, 'utf8');

  if (!record?.taskId) {
    const model = ['nano', 'nano-hood-fix', 'nano-hood-side', 'nano-hood-text', 'nano-color-hood-closed', 'nano-real-rebuild', 'nano-real-t6029', 'nano-final', 'nano-final-t6029', 'nano-final-t6029-clean', 'nano-final-t6029-h1', 'nano-final-t6029-v3', 'nano-final-t6029-v4'].includes(stage) ? 'nano-banana-pro' : 'gpt-image-2-image-to-image';
    const images = await stageImages(job, manifest);
    const created = await apiJson('POST', `${api}/tasks`, {
      mode: 'white',
      view: 'front',
      productName: `${job.id} direct two-model ${stage}`,
      sku: `${job.id}-direct-two-model-${stage}`,
      model,
      resolution: '4K',
      aspectRatio: '3:4',
      outputFormat: 'png',
      garmentStructure: 'hooded',
      garmentVolume: 'reference',
      whiteSubjectScale: job.scale,
      prompt,
      images,
    });
    record = {
      id: job.id,
      styleFolder: job.styleFolder,
      colorFolder: job.colorFolder,
      stage,
      taskId: created.taskId,
      model: created.model,
      resolution: created.resolution,
      aspectRatio: created.aspectRatio,
      promptFile,
      referencePolicy: stage === 'nano' ? 'real product photos only' : 'Nano result URL plus real product photos only',
      state: 'submitted',
      submittedAt: new Date().toISOString(),
    };
    manifest.jobs.push(record);
    await saveManifest();
    console.log(`SUBMIT ${job.id} ${stage} ${record.taskId}`);
  }

  while (!terminalStates.has(record.state)) {
    await sleep(12_000);
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    Object.assign(record, {
      state: status.state || 'waiting',
      progress: Number(status.progress || 0),
      creditsConsumed: status.creditsConsumed ?? null,
      failCode: status.failCode || '',
      failMsg: status.failMsg || '',
      resultImagesFromServer: status.resultImages || [],
    });
    console.log(`POLL ${job.id} ${stage} ${record.state}`);
    await saveManifest();
  }

  if (record.state === 'success' && !record.output) {
    const status = await apiJson('GET', `${api}/tasks/${encodeURIComponent(record.taskId)}`);
    const url = status.resultUrls?.[0];
    if (!url) throw new Error(`${job.id} ${stage} missing output URL`);
    record.output = await downloadRanged(url, path.join(outputDir, 'result'));
    record.finishedAt = new Date().toISOString();
    await saveManifest();
  }
  if (record.state !== 'success') throw new Error(`${job.id} ${stage} failed: ${record.failMsg}`);
  return record;
}

const results = await Promise.allSettled(jobs.map(runJob));
const failures = results.filter(result => result.status === 'rejected');
for (const failure of failures) console.error(failure.reason?.stack || failure.reason);
await saveManifest();
console.log(`DONE stage=${stage} success=${results.length - failures.length}/${results.length}`);
if (failures.length) process.exitCode = 1;
