import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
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
  'public/images/pixel/hero/character-desk-v2.webp':
    'da0121a44e13779c9bcb3c4c3e1d6aa5b54143bcffae7e1d6e90baae0cf5bed2',
};

const sprites = {
  'public/images/pixel/motion/steam-sprite.webp': {
    width: 192,
    height: 53,
    frames: 4,
  },
  'public/images/pixel/motion/water-reflections-sprite.webp': {
    width: 420,
    height: 44,
    frames: 3,
  },
  'public/images/pixel/motion/lighthouse-sprite.webp': {
    width: 201,
    height: 56,
    frames: 3,
  },
  'public/images/pixel/motion/terminal-status-sprite.webp': {
    width: 232,
    height: 53,
    frames: 4,
  },
  'public/images/pixel/motion/contact-lights-sprite.webp': {
    width: 140,
    height: 48,
    frames: 2,
  },
  'public/images/pixel/motion/character-blink-sprite.webp': {
    width: 375,
    height: 34,
    frames: 5,
  },
};

let failed = false;

for (const [path, expectedHash] of Object.entries(originals)) {
  try {
    const hash = createHash('sha256')
      .update(await readFile(path))
      .digest('hex');

    if (hash !== expectedHash) {
      console.error(`ORIGINAL_CHANGED ${path}`);
      failed = true;
    }
  } catch {
    console.error(`ORIGINAL_CHANGED ${path}`);
    failed = true;
  }
}

for (const [path, expected] of Object.entries(sprites)) {
  try {
    const metadata = await sharp(path).metadata();
    const { data, info } = await sharp(path)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const frameWidth = expected.width / expected.frames;
    const visibleByFrame = Array.from({ length: expected.frames }, () => 0);
    let partialAlpha = 0;
    let visibleMagenta = 0;

    for (let y = 0; y < info.height; y += 1) {
      for (let x = 0; x < info.width; x += 1) {
        const index = (y * info.width + x) * 4;
        const alpha = data[index + 3];

        if (alpha > 0) {
          visibleByFrame[Math.floor(x / frameWidth)] += 1;

          if (
            data[index] > 200 &&
            data[index + 1] < 100 &&
            data[index + 2] > 150
          ) {
            visibleMagenta += 1;
          }
        }

        if (alpha > 0 && alpha < 255) {
          partialAlpha += 1;
        }
      }
    }

    const permitsEmptyFirst =
      path.includes('lighthouse') ||
      path.includes('contact-lights') ||
      path.includes('character-blink');
    const framesAreValid = visibleByFrame.every((visible, index) =>
      path.includes('character-blink') && (index === 0 || index === 4)
        ? visible === 0
        : permitsEmptyFirst && index === 0
          ? visible === 0
          : visible > 0,
    );
    const blinkIsLocalized = path.includes('character-blink')
      ? await validateBlinkDiff(data, info.width, info.height)
      : true;
    const valid =
      metadata.format === 'webp' &&
      metadata.width === expected.width &&
      metadata.height === expected.height &&
      metadata.hasAlpha === true &&
      framesAreValid &&
      partialAlpha === 0 &&
      visibleMagenta === 0 &&
      blinkIsLocalized;

    if (!valid) {
      console.error(
        `INVALID_SPRITE ${path} ${JSON.stringify({
          metadata,
          visibleByFrame,
          partialAlpha,
          visibleMagenta,
          blinkIsLocalized,
        })}`,
      );
      failed = true;
    } else {
      console.log(
        `VALID ${path} frames=${JSON.stringify(visibleByFrame)}`,
      );
    }
  } catch (error) {
    console.error(`MISSING_SPRITE ${path}`, error);
    failed = true;
  }
}

if (failed) {
  process.exit(1);
}

async function validateBlinkDiff(spriteData, spriteWidth, spriteHeight) {
  const frameWidth = spriteWidth / 5;
  const base = await sharp(
    'design-assets/pixel/hero-revision/staging/character-desk-v2.png',
  )
    .extract({ left: 1295, top: 325, width: frameWidth, height: spriteHeight })
    .ensureAlpha()
    .raw()
    .toBuffer();
  const allowed = { left: 4, top: 7, right: 67, bottom: 26 };

  for (const frame of [1, 2, 3]) {
    let changed = 0;

    for (let y = 0; y < spriteHeight; y += 1) {
      for (let x = 0; x < frameWidth; x += 1) {
        const sourceIndex = (y * frameWidth + x) * 4;
        const spriteIndex =
          (y * spriteWidth + frame * frameWidth + x) * 4;
        const alpha = spriteData[spriteIndex + 3];
        const insideAllowedBounds =
          x >= allowed.left &&
          x < allowed.right &&
          y >= allowed.top &&
          y < allowed.bottom;

        if (alpha > 0 && !insideAllowedBounds) {
          return false;
        }

        if (alpha === 0) {
          continue;
        }

        const differs =
          base[sourceIndex] !== spriteData[spriteIndex] ||
          base[sourceIndex + 1] !== spriteData[spriteIndex + 1] ||
          base[sourceIndex + 2] !== spriteData[spriteIndex + 2] ||
          base[sourceIndex + 3] !== alpha;

        if (differs) {
          changed += 1;
        }
      }
    }

    if (changed === 0) {
      return false;
    }
  }

  return true;
}
