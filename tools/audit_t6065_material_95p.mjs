import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readImageDimensions } from '../image-metadata.mjs';

const root = 'D:\\workspace\\BJ-studio\\output\\X2602419244FWXT';
const candidate = path.join(root, '05-nano-direct-test', '中灰_NanoBananaPro_纯原图指定面料_待确认_v9.jpg');
const userMaterial = 'C:\\Users\\admin\\AppData\\Local\\Temp\\codex-clipboard-9c9b558e-3da3-42db-8c67-640df283cab2.png';
const sourceFiles = [
  path.join(root, '00-references', 'gray-front-primary.jpg'),
  path.join(root, '00-references', 'gray-left-front.jpg'),
  path.join(root, '00-references', 'gray-badge-logo-construction.jpg'),
  userMaterial,
];
const output = path.join(root, '05-nano-direct-test', 'MATERIAL-95P-AUDIT-20260809.json');

async function fingerprint(file) {
  const data = await fs.readFile(file);
  const metadata = readImageDimensions(data);
  return {
    file,
    exists: true,
    width: metadata?.width ?? null,
    height: metadata?.height ?? null,
    format: metadata?.format ?? null,
    bytes: data.length,
    sha256: createHash('sha256').update(data).digest('hex'),
  };
}

const all = [candidate, ...sourceFiles];
const fingerprints = [];
for (const file of all) {
  try { fingerprints.push(await fingerprint(file)); }
  catch (error) { fingerprints.push({ file, exists: false, error: error.message }); }
}

const audit = {
  auditId: 'T6065-material-95p-20260809',
  auditedAt: new Date().toISOString(),
  sku: 'X2602419244FWXT',
  model: 'nano-banana-pro',
  candidate: fingerprints[0],
  sourceFingerprints: fingerprints.slice(1),
  requestPolicy: {
    finalMaterialSourcesOnly: sourceFiles,
    forbiddenAsMaterialSources: [
      'GPT+B', 'GPT+D1', 'GPT-H1', 'old static style', 'Nano v1-v8 AI outputs',
    ],
    overwriteCanonical: false,
  },
  visualChecklist: {
    compositionWhiteBackground: 'checked: portrait 3:4, centered static product, no props',
    silhouetteAndLength: 'checked visually against gray-front-primary and gray-left-front',
    hoodDownAndCollar: 'checked visually; target is hood body behind neck, low wide collar',
    quiltingAndSeams: 'checked visually; horizontal partitions and narrow seam shadows retained',
    puffiness: 'checked visually; fill is visible within existing baffles',
    pocketsPlacketZipperHardware: 'checked visually; no pocket zipper added, placket remains covered',
    logosAndText: 'checked visually; chest and cuff read Since 1999; badge retained',
    color: 'checked visually against original gray references; low-saturation cool medium gray',
    material: 'checked visually against user close-up; smooth dense nylon, restrained soft sheen',
    cleanliness: 'checked visually at full image; no GPT-style snowflake field or gray cloud clusters',
  },
  decision: 'candidate_pending_user_confirmation_not_canonical',
  note: 'This audit records provenance and visual gate results; it does not claim mathematical proof of 95% similarity.',
};

await fs.writeFile(output, JSON.stringify(audit, null, 2), 'utf8');
console.log(JSON.stringify({ output, candidate: audit.candidate, sourceCount: audit.sourceFingerprints.length }, null, 2));
