import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import process from 'node:process';
import sharp from 'sharp';

const originals = {
  'public/images/pixel/hero/background.webp':
    'f5d0a79c55f003e32b63504841c1c7d3c6c15d33c72445e40245baad3ceaee05',
  'public/images/pixel/hero/character-desk.webp':
    '54e22e31200667ef30723f0a71cef8ded4dddc492e0ddde2ddfd09c191e3372a',
  'public/images/pixel/hero/panels.webp':
    '5da37693f231ca2ba89ed962aa5206c26b41913e6fb10d7f74f9f9e0f23e3761',
  'public/images/pixel/hero/foreground.webp':
    '63dc5d785d3373f73df1f78143a27d0d12db318e058a01580e142b18ab1338a0',
  'public/images/pixel/hero/panels-desktop-v2.webp':
    '4c5d7901f8d79c223daf5d22c16fc31813ef8aae418c5a512bca14d369d6d801',
};

const outputs = {
  'public/images/pixel/hero/background-clean.webp': {
    alpha: false,
    width: 1942,
    height: 809,
  },
  'public/images/pixel/hero/center-island-v2.webp': {
    alpha: true,
    width: 1942,
    height: 809,
  },
  'public/images/pixel/hero/character-desk-v2.webp': {
    alpha: true,
    width: 1942,
    height: 809,
  },
  'public/images/pixel/hero/panels-desktop-v2.webp': {
    alpha: true,
    width: 1942,
    height: 809,
  },
  'public/images/pixel/hero/panels-mobile-v2.webp': {
    alpha: true,
    width: 1942,
    height: 809,
  },
  'public/images/pixel/hero/panels-desktop-base-v3.webp': {
    alpha: true,
    width: 1942,
    height: 809,
  },
  'public/images/pixel/hero/panels-desktop-left-v3.webp': {
    alpha: true,
    width: 211,
    height: 294,
  },
};

let failed = false;

for (const [path, expectedHash] of Object.entries(originals)) {
  try {
    const buffer = await readFile(path);
    const actualHash = createHash('sha256').update(buffer).digest('hex');

    if (actualHash !== expectedHash) {
      console.error(`ORIGINAL_CHANGED ${path}`);
      failed = true;
    }
  } catch {
    console.error(`ORIGINAL_CHANGED ${path}`);
    failed = true;
  }
}

for (const [path, expected] of Object.entries(outputs)) {
  try {
    const { format, width, height, hasAlpha } = await sharp(path).metadata();
    const valid =
      format === 'webp' &&
      width === expected.width &&
      height === expected.height &&
      Boolean(hasAlpha) === expected.alpha;

    if (!valid) {
      console.error(
        `INVALID_OUTPUT ${path} ${JSON.stringify({ format, width, height, hasAlpha })}`,
      );
      failed = true;
      continue;
    }

    console.log(`VALID ${path}`);
  } catch {
    console.error(`MISSING_OUTPUT ${path}`);
    failed = true;
  }
}

try {
  const [panels, character] = await Promise.all([
    sharp('public/images/pixel/hero/panels-desktop-v2.webp')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true }),
    sharp('public/images/pixel/hero/character-desk-v2.webp')
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true }),
  ]);
  const bounds = [
    { minX: panels.info.width, maxX: -1 },
    { minX: panels.info.width, maxX: -1 },
  ];
  let characterOverlap = 0;

  for (let y = 0; y < panels.info.height; y += 1) {
    for (let x = 0; x < panels.info.width; x += 1) {
      const index = (y * panels.info.width + x) * 4;

      if (panels.data[index + 3] === 0) {
        continue;
      }

      const side = x < 1200 ? 0 : 1;
      bounds[side].minX = Math.min(bounds[side].minX, x);
      bounds[side].maxX = Math.max(bounds[side].maxX, x);

      if (character.data[index + 3] > 0) {
        characterOverlap += 1;
      }
    }
  }

  const spacingIsValid =
    bounds[0].minX === 816 &&
    bounds[0].maxX === 1026 &&
    bounds[1].minX === 1584 &&
    bounds[1].maxX === 1833 &&
    characterOverlap === 0;

  if (!spacingIsValid) {
    console.error(
      `INVALID_DESKTOP_PANEL_SPACING ${JSON.stringify({ bounds, characterOverlap })}`,
    );
    failed = true;
  } else {
    console.log(
      `VALID_DESKTOP_PANEL_SPACING ${JSON.stringify({ bounds, characterOverlap })}`,
    );
  }
} catch {
  console.error('INVALID_DESKTOP_PANEL_SPACING');
  failed = true;
}

if (failed) {
  process.exit(1);
}
