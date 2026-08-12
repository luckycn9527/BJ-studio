import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { readImageDimensions } from '../image-metadata.mjs';

const projectDir = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const sourcePath = process.argv[2] || 'C:\\Users\\admin\\AppData\\Local\\Temp\\113b3711a23a47ca8243865f908bea92.png';
const outputDir = process.argv[3] || path.join(projectDir, 'output', 'kie-puffer-volume-smoothing-20260812-v2');
const requestedMode = String(process.argv[4] || 'volume');
const runMode = ['top-repair', 'extra-volume', 'reference-plush', 'fullness-repair', 'wrinkle-polish', 'wrinkle-final', 'crease-reference', 'annotation-repair'].includes(requestedMode) ? requestedMode : 'volume';
const geometryReferencePath = process.argv[5] || '';
const promptPath = path.join(outputDir, 'prompt.txt');
const manifestPath = path.join(outputDir, 'task.json');
const outputStem = path.join(outputDir,
  runMode === 'top-repair'
    ? 'gray_blue_puffer_fuller_smoother_original_top_repaired_nano_banana_pro_2k'
    : runMode === 'annotation-repair'
      ? 'gray_blue_puffer_high_loft_annotation_guided_smooth_nano_banana_pro_2k'
    : runMode === 'crease-reference'
      ? 'gray_blue_puffer_high_loft_targeted_crease_removed_nano_banana_pro_2k'
    : runMode === 'wrinkle-final'
      ? 'gray_blue_puffer_high_loft_chest_sleeve_final_smooth_nano_banana_pro_2k'
    : runMode === 'wrinkle-polish'
      ? 'gray_blue_puffer_high_loft_chest_sleeve_wrinkle_polished_nano_banana_pro_2k'
    : runMode === 'fullness-repair'
      ? 'gray_blue_puffer_reference_fullness_construction_repaired_nano_banana_pro_2k'
    : runMode === 'reference-plush'
      ? 'gray_blue_puffer_reference_level_plush_nano_banana_pro_2k'
    : runMode === 'extra-volume'
      ? 'gray_blue_puffer_best_extra_full_smooth_nano_banana_pro_2k'
      : 'gray_blue_puffer_fuller_smoother_strict_nano_banana_pro_2k');
const sleep = milliseconds => new Promise(resolve => setTimeout(resolve, milliseconds));

const volumePrompt = `Use case: precise-object-edit.
Asset type: final photorealistic e-commerce garment detail photograph.
Input image: Image 1 is the only edit target and the only authority for the garment, person, camera, crop, lighting, color, construction, and background.

HIGHEST PRIORITY — EXACT CANVAS, CROP, PERSON, AND GARMENT GEOMETRY LOCK
This is not a new photograph and not a redesign. Use Image 1 as the unchanged canvas and perform only an in-place surface retouch inside the existing visible puffer panels. Preserve the exact pixel coordinates and shapes of the canvas edges, garment outer contours, tall hood/collar coverage at the top, front placket edge at the far left, vertical shoulder seam, curved sleeve attachment seam, and every horizontal quilting line. Preserve the original narrow strip of visible skin at the extreme upper-left exactly as it is. Do not reveal any additional neck, face, ear, hair, shoulder, body, inner clothing, or background. No zoom, pan, rotation, camera move, crop change, reframing, pose change, garment repositioning, hood/collar opening, seam movement, or new visible anatomy. If stronger fullness would require moving any locked edge or seam, apply less fullness instead.

PRIMARY EDIT
Perform a restrained professional pre-shoot garment grooming and down-fill restoration on only the visible pale gray-blue hooded puffer jacket. Make the hood body, upper back and shoulder panel, upper sleeve, and every visible quilted chamber look slightly but clearly fuller, more evenly filled, softly rounded, and better supported. Target only about 8–12% more perceived loft, created entirely inside the existing panel borders without moving any edge or seam. Redistribute the existing down filling within each existing chamber so each panel has a broad, smooth, continuous low-convex center and a narrow soft compression only immediately beside the real stitch lines.

WRINKLE CLEANUP
Remove temporary photography and handling artifacts: long vertical creases, collapsed dents, random diagonal folds, radiating pull wrinkles, wavy wrinkles, crushed or crumpled areas, and uneven hollow spots across the hood, shoulder, upper back, and sleeve. At least 90% of every large visible panel should be smooth, clean, calm, and full. Retain only 0–2 extremely short, shallow, low-contrast micro-folds per panel where genuine articulation requires them, such as the hood fold, underarm, shoulder-to-sleeve transition, or immediately beside a seam. Do not erase real construction seams, quilting stitches, edge stitching, or the fine authentic shell texture.

VOLUME TARGET
Increase loft in a controlled, premium, realistic way. The garment should feel air-filled and plush rather than flat, empty, compressed, or wrinkled, while preserving the exact original pattern and size. Keep the current outer silhouette, shoulder width and slope, armhole, sleeve diameter and direction, hood opening and curve, panel proportions, seam paths, baffle count, stitch spacing, and garment-to-body relationship. Do not inflate it into a balloon, bread-loaf blocks, spherical bulges, an oversized coat, or an altered pattern. Do not move, straighten, duplicate, remove, or invent any seam or panel.

MATERIAL AND COLOR LOCK
Preserve the exact original pale gray-blue color, neutral white balance, smooth fine high-density technical shell fabric, restrained soft sheen, and subtle natural microtexture. Show fullness through broad feathered same-color light gradients, not through sharp white highlights, dark grooves, extra texture, or fake wrinkles. No plastic, vinyl, satin, leather, wax, rubber, over-sharpening, blur, smearing, fabric replacement, color shift, whitening, warming, cooling, or saturation change.

EVERYTHING ELSE LOCKED
Change only the jacket's temporary wrinkle condition and internal loft distribution. Keep the person and every visible skin or body fragment unchanged and do not expose any new part of the person. Keep the exact pose, anatomy, garment placement, camera angle, perspective, framing, crop, image dimensions, off-white studio background, exposure, shadows, and all non-garment pixels unchanged. Do not add or remove the person, body parts, clothing components, text, logos, props, objects, borders, or watermarks.

FINAL CHECK
Return one complete 2:3 edited photograph only. Before output, compare with Image 1: the jacket is gently fuller, smoother, and more evenly padded; random shooting wrinkles and compressed dents are removed; the top hood/collar still covers exactly the same area; the same narrow skin strip and no additional person pixels are visible; every real seam, stitch, panel boundary, outer contour, color, material, background, and composition remains in the same place. If any locked element changed, restore it before output. Prefer a subtler edit over any geometry, crop, person, or construction drift.`;

const topRepairPrompt = `Use case: precise-object-edit / localized geometry restoration.
Asset type: final photorealistic e-commerce garment detail photograph.

IMAGE AUTHORITY
- Image 1 is the current retouched result and is the sole authority for the improved smooth, evenly filled, gently fuller puffer surface across the shoulder, body, and sleeve.
- Image 2 is the original photograph and is the absolute authority for the canvas, crop, camera, garment placement, top hood/collar geometry and coverage, visible-person boundary, every seam coordinate, and background.

SINGLE TARGETED CORRECTION
Keep Image 1's smoother and fuller garment surface, but correct only the top hood/collar and visible-person area so they match Image 2 exactly. Restore the original tall gray-blue hood/collar panel covering the upper center and upper-left of the frame, with the same fold, edge, opening, height, width, curve, stitching, and overlap as Image 2. Restore the original image's exact visible-person boundary: only the same narrow skin strip at the extreme upper-left may remain visible. Remove every newly exposed neck, jaw, mouth, face, ear, hair, shoulder, inner layer, or other body pixel that is not visible in Image 2. The repaired top must occupy the same pixel positions and silhouette as Image 2.

LOCK THE SUCCESSFUL RETOUCH
Below the top hood/collar correction, preserve Image 1's gently fuller, smoother, evenly padded shoulder, upper back, upper sleeve, and quilted panels. Preserve Image 1's reduced random wrinkles and broad soft same-color light gradients. Do not reintroduce Image 2's shooting creases, dents, collapsed hollows, long folds, or uneven fill. At the transition, blend the original geometry with the smooth full fabric naturally while retaining every real seam and stitch.

GLOBAL INVARIANTS
Final canvas, crop, camera angle, perspective, garment outer contours, front placket edge, vertical shoulder seam, curved sleeve attachment seam, horizontal baffle seams, panel proportions, color, fine technical shell material, off-white background, exposure, and all non-target pixels must match Image 2's original composition. No zoom, pan, rotation, reframing, garment redesign, seam movement, new anatomy, new clothing, text, logo, object, or watermark.

FINAL CHECK
Return one complete 2:3 photograph only. The final image must combine Image 2's exact original crop, top hood/collar coverage, person visibility, garment geometry, and seam placement with Image 1's smoother, less wrinkled, more evenly filled puffer surface. If the person or top geometry differs from Image 2, restore it; if the body and sleeve regain Image 2's random shooting wrinkles, smooth them again without moving geometry.`;

const extraVolumePrompt = `Use case: precise-object-edit.
Asset type: premium final e-commerce close-up of a down puffer jacket.
Input image: Image 1 is the approved current retouched photograph and the only edit target.

CREATIVE DIRECTION — ONE MORE CONTROLLED LEVEL OF LOFT
Keep the exact same photograph, but make the visible pale gray-blue puffer jacket look one refined level fuller, softer, more air-filled, and more premium than Image 1. Add approximately 15–20% more perceived down loft inside the existing hood/collar, upper back, shoulder cap, upper-sleeve chamber, lower-sleeve chamber, and visible body baffles. This should look like the real garment has been professionally steamed, gently shaken, and evenly redistributed immediately before the final product shoot—not like a different coat.

VOLUME SCULPTING
- Hood/collar: make the padded hood walls and collar body evenly full and softly supported. Replace the several deep collapsed folds with one necessary shallow, broad transition fold where the hood turns around the neck. Keep the same opening, overlap, edge, height, and seam path.
- Shoulder and upper back: create a wide, smooth, continuous low dome across the shoulder crown and upper-back panel. Remove the narrow vertical dent and any hollow channels, while retaining the real shoulder seam as a fine structural line.
- Sleeves: make each existing sleeve chamber uniformly padded with a broad convex center, calm smooth faces, and only a narrow soft compression next to the real horizontal quilting. The upper and lower sleeve should feel plush and evenly filled rather than flat or wrinkled.
- Body panels: gently restore consistent fill so the large surfaces read as smooth, resilient down chambers, not empty shell fabric.

CONTROLLED SILHOUETTE
Preserve the current pattern, shoulder width and slope, armhole, sleeve direction, hood geometry, panel proportions, baffle count, and all seam coordinates. A maximum 2–3% natural outward rebound is allowed only along the right shoulder/sleeve outer contour where needed to show real loft; do not expand the canvas or change the pose. Do not broaden the entire body, thicken the neck, enlarge the hood opening, move seams, create new panels, or change the garment-to-person relationship.

WRINKLE STANDARD
At least 92% of every large visible padded panel must be calm, smooth, and uninterrupted. Remove remaining shooting compression, long creases, diagonal pull lines, radiating wrinkles, crushed dents, wavy folds, and random surface grooves. Outside the one shallow hood transition, retain only extremely short, shallow micro-folds immediately at genuine seam intersections or articulation. Never erase actual quilting, joining seams, edge stitches, or the authentic fine shell texture.

REALISTIC MATERIAL AND LIGHT
Preserve the exact pale gray-blue color, neutral white balance, fine high-density technical nylon, and restrained semi-matte sheen. Show increased fullness using broad, soft, same-color highlight gradients over the convex panel centers and transparent shallow shadows immediately beside seams. Keep real fabric microtexture. Do not manufacture volume with dark grooves, sharp white streaks, new wrinkles, HDR contrast, or heavy shadow. No plastic, vinyl, satin, rubber, metallic shine, airbrushed blur, waxy surface, over-sharpening, gray fog, color shift, or artificial CGI finish.

ABSOLUTE LOCKS
Change only down-fill distribution, panel loft, and temporary wrinkle condition. Keep the current model fragment, visible skin, hair boundary, pose, anatomy, crop, camera angle, perspective, front placket, all garment edges, background, exposure, shadows, and image dimensions unchanged. No new face or body area, no zoom, pan, rotation, reframing, garment redesign, extra clothing, text, logo, object, border, or watermark.

FAILURE THRESHOLD
The ideal result is clearly fuller than Image 1 but still physically believable and commercially elegant. Reject and correct any balloon shape, bread-loaf blocks, spherical sleeve, overstuffed shoulder, inflated collar, hard ridge, seam distortion, pattern change, plastic smoothness, or loss of real fabric character. If more volume would cause those defects, reduce the increase until the result is the fullest natural premium version.

FINAL CHECK
Return one complete 2:3 edited photograph only. Compare with Image 1: all identity, construction, seam placement, color, material, lighting, crop, and background remain the same; the only visible improvement is a controlled extra level of even down loft, wider softer panel curvature, substantially fewer temporary wrinkles, and a smoother premium product-shoot finish.`;

const referencePlushPrompt = `Use case: precise-object-edit with a fullness reference.
Asset type: premium final e-commerce close-up of a high-fill down puffer jacket.

IMAGE ROLES — DO NOT MIX THEM
- Image 1 is the edit target and the absolute authority for the person fragment, pale gray-blue garment identity, garment pattern, hood/collar, shoulder and sleeve direction, panel topology, seam construction, camera, crop, lighting, background, and output composition. Existing seam topology and stitch identity must remain, but their positions may shift naturally as the same chambers become substantially thicker.
- Image 2 is a reference only for the DEGREE OF DOWN-FILL FULLNESS: high rounded chamber curvature, visibly thick padding, softly tensioned shell fabric, and the narrow soft compression immediately beside real stitch lines.
- Never copy Image 2's lavender color, garment design, pocket, cuff, bent-arm pose, body position, seam layout, proportions, crop, background, or model. Transfer only its normalized loft level and surface tension to the existing chambers in Image 1.

PRIMARY REQUEST — MATCH THE REFERENCE FULLNESS LEVEL
Make Image 1's existing pale gray-blue puffer unmistakably more filled and plush, reaching the same visual fullness class as Image 2 while remaining the same coat and photograph. Increase perceived down loft by approximately 70–90% relative to Image 1, with roughly 1.7–1.9 times the current apparent padded thickness. This must be a dramatic, immediately obvious high-fill transformation, not another subtle smoothing pass. The jacket should look freshly and densely filled with premium high-loft down: thick, buoyant, resilient, soft and luxurious, yet still physically believable. Matching Image 2's fullness has priority over retaining Image 1's currently flat profile.

VOLUME SCULPTING INSIDE THE EXISTING CONSTRUCTION
- Hood/collar: build a thick, cushioned, evenly supported padded wall. Convert collapsed hollows and deep crumpling into one broad, shallow articulation transition while preserving the exact opening, overlap, edge and seam path.
- Upper back and shoulder crown: create a high, generous continuous dome with depth comparable to Image 2's large filled body chambers. The shoulder must read deeply padded and buoyant rather than flat, while retaining the same anatomical slope and shoulder-seam construction.
- Upper and lower sleeve chambers: make them strongly pillowy, thick and fully packed, with a high broad convex center like Image 2's sleeve sections. Each chamber must visibly project far from its quilting boundary, with no empty zones, narrow dents, flat plateaus or long tension grooves. The sleeve should have the same dense cushion-like visual mass as the reference rather than merely appearing smoother.
- Visible body baffles: restore the same dense, even internal fill so every chamber has a thick rounded cross-section rather than a flat sheet of shell fabric.

ALLOWED NATURAL EXPANSION
Preserve the garment pattern, seam topology, baffle count, sleeve direction, pose and camera, but do not preserve the current low-volume silhouette. To reach Image 2's fullness class, allow clearly visible, physically coherent outward and inward rebound of the existing shell: approximately 12–18% across the sleeve thickness, 8–12% at the shoulder crown, and 6–10% on other visible garment contours. The background or adjacent garment area may be naturally occluded by this added thickness. Existing seams may shift smoothly with the expanding panels while keeping the same count, connectivity, order and construction. Expansion must originate from the real chambers and must not change the canvas, crop, arm direction, neckline, person identity or garment design. Do not invent, erase, duplicate or redesign seams.

SURFACE AND WRINKLE STANDARD
Let the added fill softly tension the shell. Keep at least 90–92% of each large panel calm and smoothly curved. Remove long shooting creases, collapsed dents, diagonal pull lines, vertical channels, crushed zones and random grooves. Preserve real shell microtexture and only tiny shallow compression ripples immediately beside genuine seams or articulation points. The result may have subtle natural softness, but no loose empty fabric and no broad flat panels.

COLOR, MATERIAL AND LIGHT LOCK
Preserve Image 1's exact pale gray-blue color, neutral white balance, fine high-density technical nylon and restrained semi-matte sheen. Express the stronger volume through broad feathered same-color highlights over panel centers and narrow translucent shadows beside stitching. Do not copy Image 2's purple tone. No color shift, whitening, darkening, satin shine, plastic, vinyl, rubber, metallic finish, waxy airbrushing, blur, HDR, hard specular streaks or artificial CGI texture.

ABSOLUTE INVARIANTS
Change only internal down-fill distribution, loft, the limited coherent garment rebound described above, and temporary wrinkle condition. Keep Image 1's current visible model fragment, skin and hair boundary, pose, anatomy, front placket, garment identity, hood/collar design, all construction details, camera angle, perspective, exposure, background and image dimensions. No new face or body area, inner clothing, pocket, cuff, text, logo, object, border, watermark, zoom, pan, rotation or reframing.

FAILURE CHECK
The finished garment must be clearly as full and softly supported as the reference. A very thick, rounded, cushion-like sleeve and shoulder are required; do not reject the result merely because it is much fuller than Image 1. It must still avoid a featureless balloon, rigid foam, bread-loaf blocks, cartoon bubbles or a different coat. Avoid hard ridges, pinched seams, melted stitching, double seams, over-dark grooves and plastic smoothness. If a local area looks mechanically inflated, redistribute that volume into a wider, softer chamber rather than reducing the overall target fullness.

FINAL OUTPUT
Return one complete 2:3 edited photograph only. Compare against both inputs: from Image 1, preserve all identity, design, color, seam topology, pose, crop and background; from Image 2, match only the high, rounded, evenly supported down-fill character. The visible improvement must be unmistakable at thumbnail size: approximately 1.7–1.9 times the current apparent padded thickness, substantially deeper panel projection, high broad convex curvature, smoother tensioned faces and the same premium high-loft fullness class as the reference. A result that looks nearly identical to Image 1 fails and must be made much fuller before output.`;

const fullnessRepairPrompt = `Use case: precise-object-edit / construction restoration while preserving high loft.
Asset type: final premium e-commerce close-up of a high-fill down puffer jacket.

IMAGE AUTHORITY
- Image 1 is the current high-loft edit. It is the absolute authority for the newly achieved extreme yet realistic fullness: thick rounded shoulder, deeply padded upper and lower sleeve chambers, buoyant body baffles, smooth tensioned faces, pale gray-blue material and high-fill visual mass.
- Image 2 is the approved pre-fullness photograph. It is the absolute authority for the garment identity and construction: exact visible components, absence of pockets in this crop, original placket, seam topology, baffle count and order, hood/collar design, person fragment, pose, camera, crop and background.

SINGLE CORRECTION
Keep Image 1's clearly increased reference-level fullness and broad convex panel depth, but remove every design or construction element that was accidentally invented during the fullness transfer. In particular, completely remove the new vertical rectangular pocket opening/tab visible near the lower center of Image 1; that pocket is not present in Image 2 and must not appear anywhere in the final image. Restore the lower body there as the uninterrupted pale gray-blue padded panel shown in Image 2, with matching fine nylon texture, light and fill.

RESTORE ORIGINAL GARMENT CONSTRUCTION
Use Image 2 to restore the same visible garment components, front placket, hood/collar design, shoulder seam, curved sleeve-attachment seam, horizontal quilting structure, stitch style, panel connectivity and crop content. Do not copy any pocket, cuff, purple color, bent-arm pose or design from any earlier fullness reference. The final must look like Image 2's exact coat has simply been filled with substantially more down. Seam paths may bow or shift modestly under the added fill, but their count, order, endpoints and construction identity must remain those of Image 2.

LOCK THE SUCCESSFUL HIGH LOFT
Do not flatten the garment back to Image 2. Preserve Image 1's approximately 1.7–1.9-times apparent padded thickness, its 12–18% increased sleeve thickness, 8–12% increased shoulder crown, strong cushion-like sleeve chambers, high rounded shoulder dome and evenly supported body baffles. Keep large panel faces smooth and softly tensioned, with only tiny shallow compression immediately beside real seams. The fullness must remain unmistakable at thumbnail size and comparable to a premium very-high-fill down jacket.

IDENTITY, COLOR AND MATERIAL LOCK
Preserve Image 2's exact person identity and visible-person boundary, pose, anatomy, pale gray-blue color, neutral white balance, fine high-density technical nylon, semi-matte sheen, camera angle, perspective, exposure, off-white background, canvas and 2:3 crop. No new face or body area, no inner clothing, pocket, cuff, logo, text, object, border, watermark, zoom, pan, rotation or reframing. No lavender cast, plastic, satin, vinyl, rubber, waxy blur, hard highlight, dark groove or CGI finish.

FINAL CHECK
Return one complete 2:3 edited photograph only. It must combine Image 1's dramatically fuller high-loft volume with Image 2's original garment design and visible components. The added pocket is fully gone; no new construction remains; the original seams and placket are restored; and the shoulder, sleeve and body remain substantially thicker, rounder and more buoyant than Image 2. If removing the invented pocket reduces fullness, rebuild the uninterrupted replacement panel with the same high loft as Image 1.`;

const wrinklePolishPrompt = `Use case: precise-object-edit / localized garment surface finishing.
Asset type: final premium e-commerce close-up of a very-high-fill down puffer jacket.
Input image: Image 1 is the approved high-loft photograph and the sole edit target.

HIGHEST PRIORITY — KEEP THE CURRENT HIGH-FILL RESULT
Preserve Image 1's exact dramatic high-loft volume, thick rounded shoulder, full upper and lower sleeve chambers, buoyant chest and body baffles, outer silhouette, panel depth and cushion-like visual mass. Do not reduce, flatten, shrink or redistribute away the achieved fullness. This is only a final wrinkle-removal and surface-tension pass on the chest and sleeve.

TARGET AREA 1 — CHEST
On the visible chest/body panels between the front placket at left and the armhole/sleeve at right, remove all remaining temporary shooting wrinkles and uneven fill marks: shallow horizontal pull lines, the small dimple and pinched ripple near the upper chest seam junction, faint vertical troughs, waviness, dents, loose shell areas and collapsed channels. Refill and softly tension these existing chambers so each chest panel becomes one clean, broad, uninterrupted convex surface from seam to seam. At least 96% of each chest panel face must be calm and smooth. Keep only the real horizontal quilting stitches, placket edge and construction joins.

TARGET AREA 2 — SHOULDER AND SLEEVE
On the shoulder-to-sleeve transition, upper sleeve chamber and lower visible sleeve chamber, remove the remaining long vertical folds, diagonal drag lines, narrow grooves, edge waviness, shallow dents, pinch wrinkles and loose fabric. Smooth the upper sleeve into one broad high rounded dome and the lower sleeve into one continuous plush cylinder-like chamber, with even internal down support from edge to edge. At least 96% of each sleeve chamber face must be calm, taut-soft and uninterrupted. Retain only an extremely narrow, shallow compression immediately beside the authentic curved armhole seam and horizontal quilting stitches.

HOW TO SMOOTH
Achieve smoothness by evenly redistributing the internal down fill and gently tensioning the real shell over the existing high-loft form. Preserve authentic fine technical-nylon microtexture and subtle same-color tonal variation. Use broad feathered highlights over convex centers and narrow transparent seam shadows. Do not use blur, smudge, denoise, airbrush, texture erasure or flat color painting.

ABSOLUTE GEOMETRY AND DESIGN LOCK
Keep the exact person fragment, skin and hair boundary, pose, anatomy, hood/collar including its necessary articulation fold, garment identity, current high-fill silhouette, front placket, outer contours, shoulder width, sleeve direction and diameter, all seam paths, baffle count, stitch spacing, crop, camera, perspective, background, exposure and 2:3 dimensions unchanged. Do not add or remove any garment component. No pocket, cuff, new panel, double seam, altered placket, logo, text, object, border, watermark, new face or body area, zoom, pan, rotation or reframing.

COLOR AND MATERIAL LOCK
Preserve the exact pale gray-blue color, neutral white balance, semi-matte sheen and fine high-density shell texture. No lavender cast, whitening, darkening, plastic, vinyl, satin, rubber, wax, metallic shine, over-sharpening, hard HDR highlight or CGI finish.

FAILURE CHECK
The chest and sleeve must look visibly smoother at full size while remaining equally thick and highly filled at thumbnail size. Real seams remain crisp and correctly connected; only temporary fabric wrinkles disappear. If any edit reduces loft, moves a seam, changes the silhouette, invents a component or makes the surface plastic, restore the locked structure and redo the smoothing through even internal support.

FINAL OUTPUT
Return one complete 2:3 edited photograph only. Compared with Image 1, the only visible change is that the chest, shoulder and sleeve faces are cleaner, more evenly tensioned and essentially wrinkle-free while retaining the same reference-level high down-fill volume, construction, color, material, person, crop, lighting and background.`;

const wrinkleFinalPrompt = `Use case: precise-object-edit / final localized crease removal.
Asset type: final premium e-commerce close-up of a very-high-fill down puffer jacket.
Input image: Image 1 is the approved nearly finished photograph and the only edit target.

ONLY TWO DEFECT CLASSES MAY CHANGE
1. CHEST: completely remove the remaining narrow deep vertical/diagonal tension groove on the upper chest immediately below the hood, just to the left of the curved shoulder-to-sleeve attachment seam. Also remove any faint secondary vertical trough or shallow waviness within the large chest panels. The upper chest must become one uninterrupted, broad, high convex dome from the front placket to the real armhole seam, with no pinched dimple, crease valley, dent or loose shell area.
2. SLEEVE: completely remove the remaining faint vertical waves, long soft folds and shallow dents across the center and lower third of the visible upper/lower sleeve chambers, especially above the lowest visible horizontal quilting line. Each sleeve chamber must read as one clean, uniformly supported, thick pillowy volume from seam to seam.

SMOOTHNESS STANDARD
Make 98–99% of the chest and sleeve panel faces visually wrinkle-free, calm and continuously curved. Achieve this through even internal down distribution and gentle real shell tension, not by blurring or flattening. Preserve fine nylon weave and subtle natural tonal gradients. Only genuine stitching and an extremely narrow soft compression directly touching a real seam may remain. Any free-floating line, groove, dimple or ripple more than a few millimeters away from a true seam must be removed.

DO NOT ALTER THE ACHIEVED FULLNESS
Preserve exactly the current reference-level high loft, thick shoulder crown, sleeve diameter, chest depth, body depth, outer silhouette and broad rounded panel curvature. Do not shrink, flatten, overinflate or reshape any chamber. The image must remain equally full at thumbnail size.

ABSOLUTE LOCKS
Keep the person fragment, skin and hair boundary, hood/collar and its necessary neck articulation fold, front placket, garment identity, all real seam paths and endpoints, baffle count, stitch spacing, outer contours, pose, anatomy, camera, crop, perspective, off-white background, exposure, shadows, exact pale gray-blue color, semi-matte sheen, shell microtexture and image dimensions unchanged. Add or remove no garment components. No pocket, cuff, panel, double seam, logo, text, object, border, watermark, new anatomy, zoom, pan, rotation or reframing.

MATERIAL FAILURE AVOIDANCE
No airbrushed blur, smudge, denoise, texture erasure, plastic, vinyl, satin, rubber, wax, metallic shine, hard HDR highlight, dark artificial groove, lavender color shift or CGI finish. Do not mistake the specified chest crease for a construction seam: the real curved armhole seam to its right remains; the free-standing crease to its left must disappear completely.

FINAL CHECK
Return one complete 2:3 edited photograph only. At full-size inspection, the upper chest is a clean continuous dome and both visible sleeve chambers are smooth uninterrupted pillowy surfaces. All authentic seams stay crisp and connected, and everything outside the specified residual creases remains indistinguishable from Image 1.`;

const creaseReferencePrompt = `Use case: precise-object-edit / surgically targeted crease removal.
Asset type: final premium e-commerce high-fill puffer close-up.

IMAGE ROLES
- Image 1 is the only edit target and the absolute authority for the gray-blue coat, model, identity, design, high-fill volume, seams, silhouette, crop, light and background.
- Image 2 is reference only for the smooth, tightly and evenly supported, wrinkle-free shell surface on highly filled down chambers. Do not copy Image 2's purple color, pocket, cuff, pose, arm bend, body, construction, seams, crop or any component.

REMOVE THE CHEST DEFECT — THIS IS NOT A SEAM
In Image 1, within the normalized rectangle x=28–44% of canvas width and y=31–62% of canvas height, there is a conspicuous free-standing vertical-to-diagonal crease valley on the upper chest. It begins below the hood and runs downward just LEFT of the authentic curved shoulder/armhole seam. Completely erase this entire crease, its dimpled top, dark valley, branching ripples and lower shadow. This line is temporary crushed shell fabric, NOT garment construction. Rebuild that rectangle as one broad, clean, uninterrupted convex chest dome with uniform down support, continuous pale gray-blue nylon microtexture and a seamless broad highlight gradient. The authentic shoulder/armhole seam farther right, around x=47–53%, must remain crisp and connected.

REMOVE THE SLEEVE DEFECTS
Within the visible sleeve areas x=51–82% and y=45–96%, remove every free-standing vertical band, long soft wave, shallow trough, diagonal drag line, dent and loose shell ripple that is not directly touching genuine stitching. The center of both visible sleeve chambers must become clean, smooth, thick and pillowy like the evenly tensioned surfaces in Image 2. Keep the genuine curved armhole seam and horizontal quilting lines exactly; allow only a hairline-width soft compression immediately beside those stitches.

SMOOTHNESS AND VOLUME
At full 2K inspection, 99% of the chest and sleeve chamber faces must be free of temporary wrinkles. Smooth by redistributing down and evenly tensioning the shell, never by blur or flat painting. Preserve Image 1's current very-high-fill thickness, shoulder height, sleeve diameter, chest depth, outer contours and broad convex curvature exactly. Do not flatten or reduce loft.

ABSOLUTE LOCKS
Change only the specified free-standing chest and sleeve creases. Keep Image 1's person fragment, skin/hair boundary, hood and its necessary neck fold, front placket, every authentic seam and stitch, garment components, color, fine semi-matte nylon texture, pose, camera, crop, perspective, background, exposure and dimensions unchanged. No pockets, cuffs, new panels, duplicate seams, design transfer, purple tint, logo, text, object, border, watermark, anatomy change, zoom, pan, rotation or reframing.

FAIL CONDITIONS
Fail if the chest crease remains visible; fail if a true seam moves or disappears; fail if the sleeve retains free-standing waves; fail if fullness decreases; fail if any part of Image 2's design or color appears; fail if the surface becomes blurred, plastic, waxy, satin, rubbery or CGI.

OUTPUT
Return one complete 2:3 edited photograph only. The chest is now one continuous high rounded dome, the sleeve chambers are clean uninterrupted high-loft forms, authentic stitching remains exact, and all other content matches Image 1.`;

const annotationRepairPrompt = `Use case: precise-object-edit / annotation-guided garment retouch.
Asset type: final premium e-commerce close-up of a very-high-fill down puffer jacket.

IMAGE ROLES — STRICT
- Image 1 is the clean unmarked edit target and the absolute authority for every output pixel, including the model, pale gray-blue coat, high-fill volume, garment construction, authentic seams, crop, lighting and background.
- Image 2 is an annotated duplicate used ONLY as a visual map of the defects to remove. Its red boxes, red strokes, red arrow, English labels and black instruction banner are editing markup, not scene content. Never copy, retain, faintly ghost, reflect or reproduce any red/black annotation, text, box, arrow or tint in the output.

CHEST RETOUCH — FOLLOW THE RED MAP
In Image 2, the red stroke and arrow identify the free-standing vertical crease on Image 1's upper chest. This crease is NOT a seam. Remove the entire marked crease from its top dimple below the hood through its long dark valley and branching lower ripples. Fill and reconstruct the marked chest area as one uninterrupted, broadly convex, evenly down-supported pale gray-blue panel. The result must have no line, groove, dent, dimple, shadow valley or loose ripple where the red stroke points. Preserve the true curved armhole/shoulder seam to the right of the red mark and all real horizontal quilting stitches.

SLEEVE RETOUCH — FOLLOW THE RED MAP
In Image 2, the dashed red sleeve box and three red guide strokes identify unwanted vertical waviness on Image 1. Remove all corresponding long soft waves, vertical bands, troughs, dents and loose shell ripples across the upper and lower sleeve chamber faces. Rebuild those faces as clean, continuous, deeply padded pillowy forms with uniform internal down support. Preserve only the authentic curved armhole seam and horizontal quilting stitches, with a hairline-width soft compression immediately beside them.

SURFACE STANDARD
The chest and sleeve chamber centers must be 99% calm, smooth and continuously curved at full 2K inspection. Smooth them by evenly redistributing fill and gently tensioning the real nylon shell. Preserve fine fabric microtexture and subtle broad same-color tonal gradients. Do not blur, smear, denoise, airbrush, flatten, paint over, or erase real shell texture.

LOCK CURRENT VOLUME AND DESIGN
Preserve Image 1's exact very-high-fill thickness, shoulder crown, sleeve diameter, chest depth, outer silhouette, broad convex curvature, hood/collar and garment identity. Preserve every authentic seam path, endpoint, baffle count, stitch spacing, front placket and visible component. Do not flatten, shrink, overinflate, move seams, add a pocket, cuff or panel, or import any construction from another garment.

ABSOLUTE INVARIANTS
Keep Image 1's person fragment, skin and hair boundary, pose, anatomy, camera, perspective, crop, off-white background, exposure, shadows, exact pale gray-blue color, neutral white balance, semi-matte sheen and image dimensions unchanged. No logo, text, object, border, watermark, anatomy change, zoom, pan, rotation or reframing. Output must contain zero red or black annotation artifacts and zero added writing.

FINAL INSPECTION
Return one complete clean 2:3 edited photograph only, never an annotated image. Compare against Image 2 only to confirm every red-marked defect has disappeared. Compare against Image 1 to confirm all unmarked content, authentic seams, high loft, color, material, person, crop and background remain unchanged. The result fails if the marked chest crease remains visible or the marked sleeve waves remain visible.`;

const prompt = runMode === 'top-repair'
  ? topRepairPrompt
  : runMode === 'annotation-repair'
    ? annotationRepairPrompt
  : runMode === 'crease-reference'
    ? creaseReferencePrompt
  : runMode === 'wrinkle-final'
    ? wrinkleFinalPrompt
  : runMode === 'wrinkle-polish'
    ? wrinklePolishPrompt
  : runMode === 'fullness-repair'
    ? fullnessRepairPrompt
  : runMode === 'reference-plush'
    ? referencePlushPrompt
  : runMode === 'extra-volume'
    ? extraVolumePrompt
    : volumePrompt;

async function loadLocalEnv() {
  try {
    const contents = await fs.readFile(path.join(projectDir, '.env'), 'utf8');
    for (const line of contents.split(/\r?\n/)) {
      const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/.exec(line);
      if (!match || process.env[match[1]] !== undefined) continue;
      let value = match[2].trim();
      if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
      process.env[match[1]] = value;
    }
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
}

async function request(url, apiKey, options = {}) {
  let lastError;
  for (let attempt = 1; attempt <= 5; attempt += 1) {
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          Authorization: `Bearer ${apiKey}`,
          ...(options.body ? { 'Content-Type': 'application/json' } : {}),
          ...(options.headers || {}),
        },
        signal: AbortSignal.timeout(300_000),
      });
      const text = await response.text();
      let payload;
      try { payload = text ? JSON.parse(text) : {}; } catch { payload = { message: text || `HTTP ${response.status}` }; }
      if (!response.ok || payload?.success === false || (payload?.code && Number(payload.code) >= 400)) {
        const error = new Error(payload?.msg || payload?.message || `Kie.ai HTTP ${response.status}`);
        error.retryable = response.status === 429 || response.status >= 500;
        throw error;
      }
      return payload;
    } catch (error) {
      lastError = error;
      if (attempt >= 5 || error?.retryable === false) break;
      await sleep(attempt * 1_500);
    }
  }
  throw lastError;
}

async function upload(filePath, apiKey) {
  const bytes = await fs.readFile(filePath);
  const sha256 = createHash('sha256').update(bytes).digest('hex');
  const extension = path.extname(filePath).toLowerCase() || '.png';
  const mime = extension === '.webp' ? 'image/webp' : extension === '.jpg' || extension === '.jpeg' ? 'image/jpeg' : 'image/png';
  const payload = await request('https://kieai.redpandaai.co/api/file-base64-upload', apiKey, {
    method: 'POST',
    body: JSON.stringify({
      base64Data: `data:${mime};base64,${bytes.toString('base64')}`,
      uploadPath: 'bj-studio/sources',
      fileName: `puffer-volume-smoothing-${sha256.slice(0, 12)}${extension}`,
    }),
  });
  const url = payload?.data?.downloadUrl || payload?.data?.fileUrl;
  if (!url) throw new Error('Kie.ai upload did not return a URL');
  return { url, sha256, bytes: bytes.length };
}

function parseTask(payload, taskId) {
  const data = payload?.data || {};
  let result = {};
  let params = {};
  try { result = typeof data.resultJson === 'string' ? JSON.parse(data.resultJson || '{}') : (data.resultJson || {}); } catch {}
  try { params = typeof data.param === 'string' ? JSON.parse(data.param || '{}') : (data.param || data.paramJson || {}); } catch {}
  let input = params?.input || {};
  try { input = typeof input === 'string' ? JSON.parse(input || '{}') : input; } catch { input = {}; }
  return {
    taskId: data.taskId || taskId,
    state: data.state || 'waiting',
    progress: Number(data.progress || 0),
    resultUrls: Array.isArray(result?.resultUrls) ? result.resultUrls : [],
    failCode: data.failCode || '',
    failMsg: data.failMsg || '',
    creditsConsumed: data.creditsConsumed ?? null,
    requestModel: params?.model || data.model || '',
    requestResolution: input?.resolution || '',
    requestAspectRatio: input?.aspect_ratio || '',
  };
}

async function download(url) {
  const response = await fetch(url, {
    redirect: 'follow',
    headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg,*/*;q=0.8', 'User-Agent': 'BJ-Studio/1.0 image-download' },
    signal: AbortSignal.timeout(180_000),
  });
  if (!response.ok) throw new Error(`Result download failed with HTTP ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  const metadata = readImageDimensions(buffer);
  if (!metadata?.width || !metadata?.height) throw new Error('Kie.ai returned an unsupported image');
  const extension = metadata.format === 'jpeg' ? '.jpg' : `.${metadata.format}`;
  const file = `${outputStem}${extension}`;
  await fs.writeFile(file, buffer);
  return {
    file,
    width: metadata.width,
    height: metadata.height,
    format: metadata.format,
    bytes: buffer.length,
    sha256: createHash('sha256').update(buffer).digest('hex'),
  };
}

await loadLocalEnv();
const apiKey = String(process.env.KIE_API_KEY || '').trim();
if (!apiKey) throw new Error('KIE_API_KEY is not configured');
await fs.mkdir(outputDir, { recursive: true });
await fs.writeFile(promptPath, `${prompt}\n`, 'utf8');

let manifest = {};
try { manifest = JSON.parse(await fs.readFile(manifestPath, 'utf8')); } catch {}

if (manifest.state !== 'success' || !manifest.output?.file) {
  if (!manifest.taskId || ['fail', 'failed', 'error'].includes(manifest.state)) {
    const source = await upload(sourcePath, apiKey);
    const geometryReference = ['top-repair', 'reference-plush', 'fullness-repair', 'crease-reference', 'annotation-repair'].includes(runMode)
      ? await upload(geometryReferencePath, apiKey)
      : null;
    const created = await request('https://api.kie.ai/api/v1/jobs/createTask', apiKey, {
      method: 'POST',
      body: JSON.stringify({
        model: 'nano-banana-pro',
        input: {
          prompt,
          image_input: geometryReference ? [source.url, geometryReference.url] : [source.url],
          output_format: 'png',
          aspect_ratio: '2:3',
          resolution: '2K',
        },
      }),
    });
    const taskId = created?.data?.taskId;
    if (!taskId) throw new Error('Kie.ai did not return taskId');
    manifest = {
      taskId,
      state: 'submitted',
      provider: 'Kie.ai',
      model: 'nano-banana-pro',
      resolution: '2K',
      aspectRatio: '2:3',
      runMode,
      source: { file: sourcePath, sha256: source.sha256, bytes: source.bytes },
      geometryReference: geometryReference
        ? { file: geometryReferencePath, sha256: geometryReference.sha256, bytes: geometryReference.bytes }
        : null,
      referenceRole: runMode === 'reference-plush'
        ? 'fullness-only'
        : runMode === 'annotation-repair'
          ? 'annotation-only'
        : runMode === 'crease-reference'
          ? 'smoothness-only'
        : ['top-repair', 'fullness-repair'].includes(runMode)
          ? 'geometry'
          : null,
      promptFile: promptPath,
      submittedAt: new Date().toISOString(),
    };
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    console.log(`SUBMIT ${taskId}`);
  }

  const deadline = Date.now() + 45 * 60 * 1000;
  while (Date.now() < deadline) {
    await sleep(10_000);
    const status = parseTask(await request(`https://api.kie.ai/api/v1/jobs/recordInfo?taskId=${encodeURIComponent(manifest.taskId)}`, apiKey), manifest.taskId);
    Object.assign(manifest, status, { updatedAt: new Date().toISOString() });
    console.log(`POLL ${status.state} ${status.progress}`);
    if (status.state === 'success') {
      if (!status.resultUrls[0]) throw new Error('Kie.ai task succeeded without an image URL');
      manifest.output = await download(status.resultUrls[0]);
      manifest.finishedAt = new Date().toISOString();
      await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
      break;
    }
    await fs.writeFile(manifestPath, JSON.stringify(manifest, null, 2), 'utf8');
    if (['fail', 'failed', 'error'].includes(status.state)) throw new Error(`${status.failCode} ${status.failMsg}`.trim());
  }
}

if (manifest.state !== 'success' || !manifest.output?.file) throw new Error(`Kie.ai task incomplete: ${manifest.state || 'unknown'}`);
console.log(JSON.stringify(manifest.output));
