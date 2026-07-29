import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const width = 1942;
const height = 809;
const stagingDir = 'design-assets/pixel/hero-revision/staging';
const targetDir = 'public/images/pixel/hero';

const assets = [
  { name: 'background-clean', alpha: false },
  { name: 'center-island-v2', alpha: true },
  { name: 'character-desk-v2', alpha: true },
  { name: 'panels-desktop-v2', alpha: true },
  { name: 'panels-mobile-v2', alpha: true },
];

await mkdir(targetDir, { recursive: true });

for (const { name, alpha } of assets) {
  const stagingPath = `${stagingDir}/${name}.png`;
  const targetPath = `${targetDir}/${name}.webp`;

  let pipeline = sharp(stagingPath, { failOn: 'warning' }).resize(width, height, {
    fit: 'fill',
    kernel: sharp.kernel.nearest,
  });

  pipeline = alpha ? pipeline.ensureAlpha() : pipeline.removeAlpha();

  await pipeline
    .webp({ lossless: true, effort: 6 })
    .toFile(targetPath);

  console.log(`WROTE ${targetPath}`);
}
