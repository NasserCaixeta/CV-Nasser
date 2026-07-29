import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

const sourcePath =
  'design-assets/pixel/motion/staging/hero-motion-source-chroma-v2.png';
const stagingDir = 'design-assets/pixel/motion/staging';
const publicDir = 'public/images/pixel/motion';
const chromaTolerance = 48;

await Promise.all([
  mkdir(stagingDir, { recursive: true }),
  mkdir(publicDir, { recursive: true }),
]);

const source = await sharp(sourcePath)
  .removeAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const cleanedSource = removeConnectedChroma(
  source.data,
  source.info.width,
  source.info.height,
);

const spriteDefinitions = [
  {
    name: 'steam-sprite',
    frameWidth: 48,
    frameHeight: 53,
    regions: [171, 368, 563, 758].map((left) => ({
      left,
      top: 132,
      width: 96,
      height: 106,
    })),
    mapColor: mapSteamColor,
  },
  {
    name: 'water-reflections-sprite',
    frameWidth: 140,
    frameHeight: 44,
    regions: [74, 384, 681].map((left) => ({
      left,
      top: 452,
      width: 280,
      height: 88,
    })),
    mapColor: mapWaterColor,
  },
  {
    name: 'lighthouse-sprite',
    frameWidth: 67,
    frameHeight: 56,
    regions: [139, 451, 760].map((left) => ({
      left,
      top: 678,
      width: 134,
      height: 112,
    })),
    filter: keepWarmLight,
    emptyFirstFrame: true,
  },
  {
    name: 'terminal-status-sprite',
    frameWidth: 58,
    frameHeight: 53,
    regions: [175, 362, 548, 738].map((left) => ({
      left,
      top: 968,
      width: 116,
      height: 106,
    })),
    filter: keepTerminalLight,
  },
  {
    name: 'contact-lights-sprite',
    frameWidth: 70,
    frameHeight: 48,
    regions: [253, 606].map((left) => ({
      left,
      top: 1331,
      width: 140,
      height: 96,
    })),
    filter: keepWarmLight,
    emptyFirstFrame: true,
  },
];

for (const definition of spriteDefinitions) {
  const frameBuffers = [];

  for (const [index, region] of definition.regions.entries()) {
    if (definition.emptyFirstFrame && index === 0) {
      frameBuffers.push(
        await sharp({
          create: {
            width: definition.frameWidth,
            height: definition.frameHeight,
            channels: 4,
            background: { r: 0, g: 0, b: 0, alpha: 0 },
          },
        })
          .png()
          .toBuffer(),
      );
      continue;
    }

    const frame = await sharp(cleanedSource, {
      raw: {
        width: source.info.width,
        height: source.info.height,
        channels: 4,
      },
    })
      .extract(region)
      .resize(definition.frameWidth, definition.frameHeight, {
        fit: 'fill',
        kernel: sharp.kernel.nearest,
      })
      .raw()
      .toBuffer({ resolveWithObject: true });

    if (definition.filter) {
      for (let pixel = 0; pixel < frame.data.length; pixel += 4) {
        if (
          frame.data[pixel + 3] > 0 &&
          !definition.filter(
            frame.data[pixel],
            frame.data[pixel + 1],
            frame.data[pixel + 2],
          )
        ) {
          frame.data[pixel + 3] = 0;
        }
      }
    }

    if (definition.mapColor) {
      for (let pixel = 0; pixel < frame.data.length; pixel += 4) {
        if (frame.data[pixel + 3] === 0) {
          continue;
        }

        const [red, green, blue] = definition.mapColor(
          frame.data[pixel],
          frame.data[pixel + 1],
          frame.data[pixel + 2],
        );
        frame.data[pixel] = red;
        frame.data[pixel + 1] = green;
        frame.data[pixel + 2] = blue;
      }
    }

    frameBuffers.push(
      await sharp(frame.data, {
        raw: {
          width: definition.frameWidth,
          height: definition.frameHeight,
          channels: 4,
        },
      })
        .png()
        .toBuffer(),
    );
  }

  const sheetWidth = definition.frameWidth * frameBuffers.length;
  const stagingPath = `${stagingDir}/${definition.name}.png`;
  const publicPath = `${publicDir}/${definition.name}.webp`;
  const composites = frameBuffers.map((input, index) => ({
    input,
    left: index * definition.frameWidth,
    top: 0,
  }));

  await sharp({
    create: {
      width: sheetWidth,
      height: definition.frameHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toFile(stagingPath);

  await sharp(stagingPath)
    .webp({ lossless: true, effort: 6 })
    .toFile(publicPath);

  console.log(
    `WROTE ${publicPath} frames=${frameBuffers.length} frame=${definition.frameWidth}x${definition.frameHeight}`,
  );
}

const blinkFrameWidth = 75;
const blinkFrameHeight = 34;
const blinkAllowedBounds = { left: 4, top: 7, right: 67, bottom: 26 };
const transparentBlinkFrame = await sharp({
  create: {
    width: blinkFrameWidth,
    height: blinkFrameHeight,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .png()
  .toBuffer();
const blinkHalfFrame = await normalizeBlinkFrame(
  `${stagingDir}/character-blink-half-patch.png`,
);
const blinkClosedFrame = await normalizeBlinkFrame(
  `${stagingDir}/character-blink-closed-patch.png`,
);
const blinkFrames = [
  transparentBlinkFrame,
  blinkHalfFrame,
  blinkClosedFrame,
  blinkHalfFrame,
  transparentBlinkFrame,
];
const blinkStagingPath = `${stagingDir}/character-blink-sprite.png`;
const blinkPublicPath = `${publicDir}/character-blink-sprite.webp`;

await sharp({
  create: {
    width: blinkFrameWidth * blinkFrames.length,
    height: blinkFrameHeight,
    channels: 4,
    background: { r: 0, g: 0, b: 0, alpha: 0 },
  },
})
  .composite(
    blinkFrames.map((input, index) => ({
      input,
      left: index * blinkFrameWidth,
      top: 0,
    })),
  )
  .png()
  .toFile(blinkStagingPath);

await sharp(blinkStagingPath)
  .webp({ lossless: true, effort: 6 })
  .toFile(blinkPublicPath);

console.log(
  `WROTE ${blinkPublicPath} frames=${blinkFrames.length} frame=${blinkFrameWidth}x${blinkFrameHeight}`,
);

async function normalizeBlinkFrame(path) {
  const metadata = await sharp(path).metadata();

  if (
    metadata.width !== blinkFrameWidth ||
    metadata.height !== blinkFrameHeight
  ) {
    throw new Error(
      `Unexpected approved blink frame dimensions for ${path}: ${metadata.width}x${metadata.height}`,
    );
  }

  const frame = await sharp(path)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  for (let y = 0; y < blinkFrameHeight; y += 1) {
    for (let x = 0; x < blinkFrameWidth; x += 1) {
      const index = (y * blinkFrameWidth + x) * 4;
      const insideEyePatch =
        x >= blinkAllowedBounds.left &&
        x < blinkAllowedBounds.right &&
        y >= blinkAllowedBounds.top &&
        y < blinkAllowedBounds.bottom;

      if (!insideEyePatch) {
        frame.data[index + 3] = 0;
      } else if (frame.data[index + 3] > 0) {
        frame.data[index + 3] = 255;
      }
    }
  }

  return sharp(frame.data, {
    raw: {
      width: blinkFrameWidth,
      height: blinkFrameHeight,
      channels: 4,
    },
  })
    .png()
    .toBuffer();
}

function removeConnectedChroma(rgb, width, height) {
  const key = [rgb[0], rgb[1], rgb[2]];
  const background = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let head = 0;
  let tail = 0;

  const push = (index) => {
    if (background[index]) {
      return;
    }

    const sourceIndex = index * 3;
    const distance = Math.max(
      Math.abs(rgb[sourceIndex] - key[0]),
      Math.abs(rgb[sourceIndex + 1] - key[1]),
      Math.abs(rgb[sourceIndex + 2] - key[2]),
    );

    if (distance <= chromaTolerance) {
      background[index] = 1;
      queue[tail] = index;
      tail += 1;
    }
  };

  for (let x = 0; x < width; x += 1) {
    push(x);
    push((height - 1) * width + x);
  }

  for (let y = 0; y < height; y += 1) {
    push(y * width);
    push(y * width + width - 1);
  }

  while (head < tail) {
    const index = queue[head];
    const x = index % width;
    const y = Math.floor(index / width);
    head += 1;

    if (x > 0) push(index - 1);
    if (x + 1 < width) push(index + 1);
    if (y > 0) push(index - width);
    if (y + 1 < height) push(index + width);
  }

  const rgba = Buffer.alloc(width * height * 4);

  for (let index = 0; index < width * height; index += 1) {
    const sourceIndex = index * 3;
    const targetIndex = index * 4;
    let red = rgb[sourceIndex];
    let green = rgb[sourceIndex + 1];
    let blue = rgb[sourceIndex + 2];

    if (red > 200 && green < 100 && blue > 150) {
      red = 40;
      green = 91;
      blue = 168;
    }

    rgba[targetIndex] = red;
    rgba[targetIndex + 1] = green;
    rgba[targetIndex + 2] = blue;
    rgba[targetIndex + 3] = background[index] ? 0 : 255;
  }

  return rgba;
}

function keepWarmLight(red, green, blue) {
  return red >= 170 && green >= 95 && blue <= 175;
}

function keepTerminalLight(red, green, blue) {
  const isNeutralLight = red >= 125 && green >= 125 && blue >= 125;
  const isGreenLight = green >= 115 && green > red * 1.2 && green > blue * 1.05;
  const isRedLight = red >= 145 && red > green * 1.25;

  return isNeutralLight || isGreenLight || isRedLight;
}

function mapSteamColor(red, green, blue) {
  const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;

  if (luminance >= 220) return [255, 255, 255];
  if (luminance >= 180) return [220, 242, 255];
  if (luminance >= 130) return [168, 211, 255];
  return [111, 168, 232];
}

function mapWaterColor(red, green, blue) {
  const luminance = red * 0.2126 + green * 0.7152 + blue * 0.0722;

  if (luminance >= 220) return [216, 247, 255];
  if (luminance >= 170) return [130, 207, 255];
  if (luminance >= 110) return [61, 156, 255];
  return [31, 110, 212];
}
