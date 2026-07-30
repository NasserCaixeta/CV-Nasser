import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const sourcePath = "public/images/pixel/hero/background-clean.webp";
const stagingDir = "design-assets/pixel/motion/staging";
const publicDir = "public/images/pixel/motion";

const definitions = [
  {
    name: "cloud-wide",
    region: { left: 35, top: 20, width: 390, height: 200 },
  },
  {
    name: "cloud-small",
    region: { left: 430, top: 215, width: 150, height: 130 },
  },
];

await Promise.all([
  mkdir(stagingDir, { recursive: true }),
  mkdir(publicDir, { recursive: true }),
]);

for (const definition of definitions) {
  const { data, info } = await sharp(sourcePath)
    .extract(definition.region)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const pixelCount = info.width * info.height;
  const candidateMask = new Uint8Array(pixelCount);

  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    const index = pixel * 4;
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];

    candidateMask[pixel] =
      red > 165 && green > 198 && blue > 220 ? 1 : 0;
  }

  const selectedMask = keepLargestConnectedComponent(
    candidateMask,
    info.width,
    info.height,
  );

  for (let pixel = 0; pixel < pixelCount; pixel += 1) {
    data[pixel * 4 + 3] = selectedMask[pixel] ? 255 : 0;
  }

  const pngBuffer = await sharp(data, {
    raw: {
      width: info.width,
      height: info.height,
      channels: 4,
    },
  })
    .trim({ background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .png()
    .toBuffer();

  const stagingPath = `${stagingDir}/${definition.name}.png`;
  const publicPath = `${publicDir}/${definition.name}.webp`;

  await sharp(pngBuffer).png().toFile(stagingPath);
  await sharp(pngBuffer)
    .webp({ lossless: true, effort: 6 })
    .toFile(publicPath);

  const metadata = await sharp(publicPath).metadata();
  console.log(
    `WROTE_CLOUD ${publicPath} ${metadata.width}x${metadata.height}`,
  );
}

function keepLargestConnectedComponent(mask, width, height) {
  const visited = new Uint8Array(mask.length);
  let largest = [];

  for (let start = 0; start < mask.length; start += 1) {
    if (!mask[start] || visited[start]) continue;

    const queue = [start];
    const component = [];
    visited[start] = 1;

    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const pixel = queue[cursor];
      const x = pixel % width;
      const y = Math.floor(pixel / width);
      component.push(pixel);

      const neighbors = [
        x > 0 ? pixel - 1 : -1,
        x + 1 < width ? pixel + 1 : -1,
        y > 0 ? pixel - width : -1,
        y + 1 < height ? pixel + width : -1,
      ];

      for (const neighbor of neighbors) {
        if (neighbor >= 0 && mask[neighbor] && !visited[neighbor]) {
          visited[neighbor] = 1;
          queue.push(neighbor);
        }
      }
    }

    if (component.length > largest.length) {
      largest = component;
    }
  }

  const selected = new Uint8Array(mask.length);
  for (const pixel of largest) selected[pixel] = 1;
  return selected;
}
