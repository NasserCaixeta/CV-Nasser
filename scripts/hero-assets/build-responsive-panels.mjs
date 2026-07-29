import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const sourcePath =
  "design-assets/pixel/hero-revision/staging/panels-desktop-v2.png";
const stagingDir = "design-assets/pixel/hero-revision/staging";
const publicDir = "public/images/pixel/hero";
const canvas = { width: 1942, height: 809 };
const leftGroup = { left: 816, top: 137, width: 211, height: 294 };

await Promise.all([
  mkdir(stagingDir, { recursive: true }),
  mkdir(publicDir, { recursive: true }),
]);

const source = await sharp(sourcePath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

if (source.info.width !== canvas.width || source.info.height !== canvas.height) {
  throw new Error(
    `Unexpected panel canvas: ${source.info.width}x${source.info.height}`,
  );
}

const baseData = Buffer.from(source.data);
const groupData = Buffer.alloc(leftGroup.width * leftGroup.height * 4);

for (let y = 0; y < leftGroup.height; y += 1) {
  const sourceStart =
    ((leftGroup.top + y) * canvas.width + leftGroup.left) * 4;
  const sourceEnd = sourceStart + leftGroup.width * 4;
  const groupStart = y * leftGroup.width * 4;

  source.data.copy(groupData, groupStart, sourceStart, sourceEnd);
  baseData.fill(0, sourceStart, sourceEnd);
}

const baseStagingPath = `${stagingDir}/panels-desktop-base-v3.png`;
const groupStagingPath = `${stagingDir}/panels-desktop-left-v3.png`;
const basePublicPath = `${publicDir}/panels-desktop-base-v3.webp`;
const groupPublicPath = `${publicDir}/panels-desktop-left-v3.webp`;

await sharp(baseData, {
  raw: { width: canvas.width, height: canvas.height, channels: 4 },
})
  .png()
  .toFile(baseStagingPath);

await sharp(groupData, {
  raw: { width: leftGroup.width, height: leftGroup.height, channels: 4 },
})
  .png()
  .toFile(groupStagingPath);

await Promise.all([
  sharp(baseStagingPath)
    .webp({ lossless: true, effort: 6 })
    .toFile(basePublicPath),
  sharp(groupStagingPath)
    .webp({ lossless: true, effort: 6 })
    .toFile(groupPublicPath),
]);

const [decodedBase, decodedGroup] = await Promise.all([
  sharp(baseStagingPath).ensureAlpha().raw().toBuffer(),
  sharp(groupStagingPath).ensureAlpha().raw().toBuffer(),
]);
const recomposed = Buffer.from(decodedBase);

for (let y = 0; y < leftGroup.height; y += 1) {
  const targetStart =
    ((leftGroup.top + y) * canvas.width + leftGroup.left) * 4;
  const sourceStart = y * leftGroup.width * 4;
  decodedGroup.copy(
    recomposed,
    targetStart,
    sourceStart,
    sourceStart + leftGroup.width * 4,
  );
}

if (!visuallyEqual(recomposed, source.data)) {
  throw new Error("Responsive panel layers do not recompose exactly.");
}

console.log(
  `WROTE ${basePublicPath} ${canvas.width}x${canvas.height}`,
);
console.log(
  `WROTE ${groupPublicPath} ${leftGroup.width}x${leftGroup.height}`,
);
console.log("VALID exact zero-offset recomposition");

function visuallyEqual(actual, expected) {
  for (let index = 0; index < actual.length; index += 4) {
    if (actual[index + 3] !== expected[index + 3]) {
      return false;
    }

    if (
      actual[index + 3] > 0 &&
      (actual[index] !== expected[index] ||
        actual[index + 1] !== expected[index + 1] ||
        actual[index + 2] !== expected[index + 2])
    ) {
      return false;
    }
  }

  return true;
}
