import { stat } from "node:fs/promises";
import sharp from "sharp";

const assets = [
  {
    path: "public/images/pixel/motion/cloud-wide.webp",
    width: 333,
    height: 152,
  },
  {
    path: "public/images/pixel/motion/cloud-small.webp",
    width: 82,
    height: 54,
  },
];

let failed = false;
let combinedBytes = 0;

for (const expected of assets) {
  try {
    const metadata = await sharp(expected.path).metadata();
    const file = await stat(expected.path);
    const { data, info } = await sharp(expected.path)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    let transparent = 0;
    let opaque = 0;
    let partialAlpha = 0;
    let visibleMagenta = 0;

    for (let index = 0; index < data.length; index += 4) {
      const alpha = data[index + 3];

      if (alpha === 0) transparent += 1;
      else if (alpha === 255) opaque += 1;
      else partialAlpha += 1;

      if (
        alpha > 0 &&
        data[index] > 200 &&
        data[index + 1] < 100 &&
        data[index + 2] > 150
      ) {
        visibleMagenta += 1;
      }
    }

    combinedBytes += file.size;

    const valid =
      metadata.format === "webp" &&
      info.width === expected.width &&
      info.height === expected.height &&
      metadata.hasAlpha === true &&
      transparent > 0 &&
      opaque > 0 &&
      partialAlpha === 0 &&
      visibleMagenta === 0;

    if (!valid) {
      console.error(
        `INVALID_CLOUD ${expected.path} ${JSON.stringify({
          metadata,
          transparent,
          opaque,
          partialAlpha,
          visibleMagenta,
        })}`,
      );
      failed = true;
    } else {
      console.log(
        `VALID_CLOUD ${expected.path} ${info.width}x${info.height} bytes=${file.size}`,
      );
    }
  } catch (error) {
    console.error(`MISSING_CLOUD ${expected.path}`, error);
    failed = true;
  }
}

if (combinedBytes > 100 * 1024) {
  console.error(`CLOUD_BUDGET_EXCEEDED bytes=${combinedBytes} limit=102400`);
  failed = true;
}

if (failed) {
  process.exit(1);
}

console.log(`VALID_CLOUD_BUDGET bytes=${combinedBytes} limit=102400`);
