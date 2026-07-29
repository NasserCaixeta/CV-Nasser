import sharp from 'sharp';

const assetPath =
  'design-assets/pixel/hero-revision/staging/panels-desktop-v2.png';
const canvasWidth = 1942;
const splitX = 1200;
const targetLeftMinX = 816;
const targetRightMinX = 1584;

const { data, info } = await sharp(assetPath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });

function findMinOpaqueX(startX, endX) {
  for (let x = startX; x < endX; x += 1) {
    for (let y = 0; y < info.height; y += 1) {
      if (data[(y * info.width + x) * 4 + 3] > 0) {
        return x;
      }
    }
  }

  throw new Error(`No opaque pixels found between x=${startX} and x=${endX}`);
}

const leftOffset = targetLeftMinX - findMinOpaqueX(0, splitX);
const rightOffset =
  targetRightMinX - findMinOpaqueX(splitX, info.width);
const adjusted = Buffer.alloc(data.length);

for (let y = 0; y < info.height; y += 1) {
  for (let x = 0; x < info.width; x += 1) {
    const sourceIndex = (y * info.width + x) * 4;

    if (data[sourceIndex + 3] === 0) {
      continue;
    }

    const targetX = x + (x < splitX ? leftOffset : rightOffset);

    if (targetX < 0 || targetX >= canvasWidth) {
      throw new Error(`Panel pixel would be clipped at x=${targetX}`);
    }

    const targetIndex = (y * info.width + targetX) * 4;
    data.copy(adjusted, targetIndex, sourceIndex, sourceIndex + 4);
  }
}

await sharp(adjusted, {
  raw: {
    width: info.width,
    height: info.height,
    channels: 4,
  },
})
  .png()
  .toFile(assetPath);

console.log(
  `ADJUSTED ${assetPath} left=${leftOffset}px right=${rightOffset}px`,
);
