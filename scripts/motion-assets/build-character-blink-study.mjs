import { mkdir } from "node:fs/promises";
import sharp from "sharp";

const characterPath =
  "design-assets/pixel/hero-revision/staging/character-desk-v2.png";
const stagingDir = "design-assets/pixel/motion/staging";
const auditDir = "design-assets/pixel/motion/audit";

const patch = { left: 1295, top: 325, width: 75, height: 34 };
const face = { left: 1260, top: 235, width: 190, height: 190 };
const eyes = [
  { side: "left", top: 7, bottom: 26, innerDirection: 1 },
  { side: "right", top: 7, bottom: 26, innerDirection: -1 },
];

await Promise.all([
  mkdir(stagingDir, { recursive: true }),
  mkdir(auditDir, { recursive: true }),
]);

const source = await sharp(characterPath)
  .ensureAlpha()
  .raw()
  .toBuffer({ resolveWithObject: true });
const basePatch = extractRaw(
  source.data,
  source.info.width,
  patch.left,
  patch.top,
  patch.width,
  patch.height,
);

const halfPatch = makeBlinkPatch(basePatch, "half");
const closedPatch = makeBlinkPatch(basePatch, "closed");

const baseFace = await sharp(characterPath)
  .extract(face)
  .png()
  .toBuffer();
const halfFace = await compositePatchOnFace(halfPatch);
const closedFace = await compositePatchOnFace(closedPatch);
const gap = 16;
const studyWidth = face.width * 5 + gap * 4;
const panels = [baseFace, halfFace, closedFace, halfFace, baseFace];

const study = await sharp({
  create: {
    width: studyWidth,
    height: face.height,
    channels: 4,
    background: { r: 255, g: 0, b: 255, alpha: 1 },
  },
})
  .composite(
    panels.map((input, index) => ({
      input,
      left: index * (face.width + gap),
      top: 0,
    })),
  )
  .resize(studyWidth * 2, face.height * 2, {
    kernel: sharp.kernel.nearest,
  })
  .png()
  .toFile(`${stagingDir}/character-blink-study.png`);

await sharp(halfPatch.data, {
  raw: {
    width: patch.width,
    height: patch.height,
    channels: 4,
  },
})
  .png()
  .toFile(`${stagingDir}/character-blink-half-patch.png`);

await sharp(closedPatch.data, {
  raw: {
    width: patch.width,
    height: patch.height,
    channels: 4,
  },
})
  .png()
  .toFile(`${stagingDir}/character-blink-closed-patch.png`);

await sharp(characterPath)
  .composite([
    {
      input: await sharp(closedPatch.data, {
        raw: {
          width: patch.width,
          height: patch.height,
          channels: 4,
        },
      })
        .png()
        .toBuffer(),
      left: patch.left,
      top: patch.top,
    },
  ])
  .png()
  .toFile(`${auditDir}/character-blink-closed-layer-preview.png`);

console.log(
  JSON.stringify(
    {
      study,
      patch,
      outputs: [
        `${stagingDir}/character-blink-study.png`,
        `${stagingDir}/character-blink-half-patch.png`,
        `${stagingDir}/character-blink-closed-patch.png`,
        `${auditDir}/character-blink-closed-layer-preview.png`,
      ],
    },
    null,
    2,
  ),
);

function makeBlinkPatch(base, state) {
  const output = {
    data: Buffer.from(base.data),
    width: base.width,
    height: base.height,
  };

  for (const eye of eyes) {
    const eraseBottom = state === "half" ? 18 : eye.bottom;

    for (let y = eye.top; y < eraseBottom; y += 1) {
      const [rowStart, rowEnd] = getEyeRowBounds(eye.side, y);

      for (let x = rowStart; x < rowEnd; x += 1) {
        const sampleY = 27 + ((y - eye.top) % 3);
        const skin = findSkinPixelOnRow(
          base.data,
          base.width,
          x,
          sampleY,
          eye.innerDirection,
        );
        writePixel(output.data, output.width, x, y, skin);
      }
    }

    const lidY = state === "half" ? 17 : 17;
    const start = eye.side === "left" ? 7 : 46;
    const end = eye.side === "left" ? 21 : 64;
    const lidColor = findLidColor(base.data, base.width);

    for (let x = start; x <= end; x += 1) {
      const y = x === start || x === end ? lidY + 1 : lidY;
      writePixel(output.data, output.width, x, y, lidColor);

      if (state === "closed" && x > start + 1 && x < end - 1) {
        writePixel(output.data, output.width, x, y + 1, lidColor);
      }
    }
  }

  return output;
}

async function compositePatchOnFace(blinkPatch) {
  const input = await sharp(blinkPatch.data, {
    raw: {
      width: blinkPatch.width,
      height: blinkPatch.height,
      channels: 4,
    },
  })
    .png()
    .toBuffer();

  return sharp(baseFace)
    .composite([
      {
        input,
        left: patch.left - face.left,
        top: patch.top - face.top,
      },
    ])
    .png()
    .toBuffer();
}

function extractRaw(data, sourceWidth, left, top, width, height) {
  const output = Buffer.alloc(width * height * 4);

  for (let y = 0; y < height; y += 1) {
    const sourceStart = ((top + y) * sourceWidth + left) * 4;
    data.copy(output, y * width * 4, sourceStart, sourceStart + width * 4);
  }

  return { data: output, width, height };
}

function isSkinPixel([red, green, blue, alpha]) {
  return (
    alpha === 255 &&
    red > 145 &&
    green > 75 &&
    green < 210 &&
    blue < 155 &&
    red > green
  );
}

function findSkinPixelOnRow(data, width, x, y, direction) {
  for (let distance = 1; distance < width; distance += 1) {
    const candidateX = x + distance * direction;

    if (candidateX >= 0 && candidateX < width) {
      const candidate = readPixel(data, width, candidateX, y);

      if (isSkinPixel(candidate)) {
        return candidate;
      }
    }
  }

  return [244, 166, 96, 255];
}

function getEyeRowBounds(side, y) {
  if (side === "left") {
    if (y <= 8) return [7, 20];
    if (y <= 11) return [5, 22];
    if (y <= 23) return [4, 23];
    return [7, 21];
  }

  if (y <= 8) return [47, 63];
  if (y <= 11) return [44, 66];
  if (y <= 23) return [43, 67];
  return [46, 64];
}

function findLidColor(data, width) {
  const preferred = [
    readPixel(data, width, 13, 2),
    readPixel(data, width, 51, 2),
  ].find(
    ([red, green, blue, alpha]) =>
      alpha === 255 &&
      red >= 40 &&
      red <= 135 &&
      green < 100 &&
      blue < 85,
  );

  return preferred ?? [79, 45, 35, 255];
}

function readPixel(data, width, x, y) {
  const index = (y * width + x) * 4;
  return [
    data[index],
    data[index + 1],
    data[index + 2],
    data[index + 3],
  ];
}

function writePixel(data, width, x, y, color) {
  const index = (y * width + x) * 4;
  data[index] = color[0];
  data[index + 1] = color[1];
  data[index + 2] = color[2];
  data[index + 3] = color[3];
}
