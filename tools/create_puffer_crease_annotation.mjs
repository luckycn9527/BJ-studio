import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';

const sourcePath = process.argv[2];
const outputPath = process.argv[3];

if (!sourcePath || !outputPath) {
  throw new Error('Usage: node tools/create_puffer_crease_annotation.mjs <source> <output>');
}

const image = sharp(sourcePath);
const metadata = await image.metadata();
const width = metadata.width;
const height = metadata.height;

if (width !== 1696 || height !== 2528) {
  throw new Error(`Expected 1696x2528 source, received ${width}x${height}`);
}

const overlay = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <filter id="shadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="5" flood-color="#000" flood-opacity="0.65"/>
    </filter>
    <marker id="arrow" markerWidth="12" markerHeight="12" refX="10" refY="6" orient="auto">
      <path d="M0,0 L12,6 L0,12 Z" fill="#ff2020"/>
    </marker>
  </defs>

  <rect x="175" y="565" width="610" height="990" rx="42" fill="#ff2020" fill-opacity="0.07"
        stroke="#ff2020" stroke-width="14" stroke-dasharray="32 22"/>
  <path d="M590 770 C545 900 548 1110 560 1410" fill="none" stroke="#ff2020"
        stroke-width="48" stroke-linecap="round" stroke-opacity="0.78" filter="url(#shadow)"/>
  <path d="M245 545 C330 595 450 655 548 754" fill="none" stroke="#ff2020"
        stroke-width="18" stroke-linecap="round" marker-end="url(#arrow)" filter="url(#shadow)"/>
  <rect x="145" y="470" width="475" height="92" rx="20" fill="#ff2020" fill-opacity="0.94" filter="url(#shadow)"/>
  <text x="382" y="530" fill="white" font-family="Arial, sans-serif" font-size="42" font-weight="700" text-anchor="middle">REMOVE CHEST CREASE</text>

  <rect x="790" y="1060" width="600" height="1100" rx="54" fill="#ff2020" fill-opacity="0.055"
        stroke="#ff2020" stroke-width="14" stroke-dasharray="32 22"/>
  <path d="M960 1210 C935 1450 965 1730 975 2050" fill="none" stroke="#ff2020"
        stroke-width="30" stroke-linecap="round" stroke-opacity="0.6" filter="url(#shadow)"/>
  <path d="M1110 1210 C1088 1480 1110 1750 1120 2060" fill="none" stroke="#ff2020"
        stroke-width="30" stroke-linecap="round" stroke-opacity="0.6" filter="url(#shadow)"/>
  <path d="M1250 1240 C1228 1490 1250 1750 1265 2050" fill="none" stroke="#ff2020"
        stroke-width="30" stroke-linecap="round" stroke-opacity="0.6" filter="url(#shadow)"/>
  <rect x="830" y="990" width="520" height="92" rx="20" fill="#ff2020" fill-opacity="0.94" filter="url(#shadow)"/>
  <text x="1090" y="1050" fill="white" font-family="Arial, sans-serif" font-size="40" font-weight="700" text-anchor="middle">SMOOTH SLEEVE WAVES</text>

  <rect x="175" y="2210" width="1345" height="120" rx="24" fill="#111" fill-opacity="0.86" filter="url(#shadow)"/>
  <text x="848" y="2286" fill="white" font-family="Arial, sans-serif" font-size="40" font-weight="700" text-anchor="middle">RED MARKS ARE EDIT INSTRUCTIONS — DO NOT COPY RED INTO OUTPUT</text>
</svg>`;

await fs.mkdir(path.dirname(outputPath), { recursive: true });
await image
  .composite([{ input: Buffer.from(overlay) }])
  .png()
  .toFile(outputPath);

console.log(JSON.stringify({ outputPath, width, height }));
