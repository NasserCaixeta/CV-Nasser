import { expect, test, type Locator, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const auditDir = path.join(
  repoRoot,
  "design-assets/pixel/hero-revision/audit",
);

const runtimeErrors = new WeakMap<Page, string[]>();

type LayerGeometry = {
  scene: { x: number; y: number; width: number; height: number };
  canvas: { x: number; y: number; width: number; height: number };
  background: { x: number; y: number; width: number; height: number };
  mobileBackgroundCanvas: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  foreground: { x: number; y: number; width: number; height: number };
  center: { x: number; y: number; width: number; height: number };
  backgroundKind: "desktop-tall" | "mobile-canvas";
  backgroundTransform: string;
  foregroundTransform: string;
  centerTranslateY: number;
};

type RevealState = {
  opacity: number;
  transform: string;
  translateY: number;
};

test.beforeAll(async () => {
  await mkdir(auditDir, { recursive: true });
});

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  runtimeErrors.set(page, errors);

  page.on("pageerror", (error) => {
    errors.push(`pageerror: ${error.message}`);
  });
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console.error: ${message.text()}`);
    }
  });
});

test.afterEach(async ({ page }) => {
  expect(
    runtimeErrors.get(page) ?? [],
    "the page must not emit console errors, page errors, or hydration errors",
  ).toEqual([]);
});

async function gotoReady(
  page: Page,
  viewport: { width: number; height: number },
) {
  await page.setViewportSize(viewport);
  await page.goto("/pt");
  await page.addStyleTag({
    content: "nextjs-portal { display: none !important; }",
  });

  await expect(page.getByRole("status")).toBeHidden({ timeout: 8_000 });
  await expect(page.locator(".pixel-hero-scene")).toBeVisible();
  await expect(page.locator(".pixel-hero-layer")).toHaveCount(5);
  await expect
    .poll(
      () =>
        page.locator(".pixel-hero-layer").evaluateAll((images) =>
          images.every((image) => {
            const asset = image as HTMLImageElement;
            return (
              asset.complete &&
              asset.naturalWidth > 0 &&
              asset.naturalHeight > 0
            );
          }),
        ),
      { message: "all hero layers should be decoded before capture" },
    )
    .toBe(true);
  await expect(page.locator("[data-pixel-cloud]")).toHaveCount(2);
  await expect
    .poll(
      () =>
        page.locator("[data-pixel-cloud]").evaluateAll((images) =>
          images.every((image) => {
            const asset = image as HTMLImageElement;
            return (
              asset.complete &&
              asset.naturalWidth > 0 &&
              asset.naturalHeight > 0
            );
          }),
        ),
      { message: "both cloud assets should be decoded before capture" },
    )
    .toBe(true);
  await page.evaluate(() => document.fonts.ready);

  const pageWidth = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(pageWidth.scrollWidth).toBeLessThanOrEqual(pageWidth.innerWidth);
}

async function expectPanelAsset(page: Page, expectedName: string) {
  await expect
    .poll(async () => {
      const currentSrc = await page
        .locator(".pixel-layer-panels")
        .evaluate((image) => (image as HTMLImageElement).currentSrc);
      const sourceUrl = new URL(currentSrc);
      const assetPath =
        sourceUrl.searchParams.get("url") ?? sourceUrl.pathname;

      return decodeURIComponent(assetPath).split("/").pop();
    })
    .toBe(expectedName);
}

async function expectIntegratedProductVisible(page: Page) {
  await expect(page.locator("body > header")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Nasser Caixeta", exact: true }),
  ).toBeVisible();
  await expect(page.locator(".pixel-hero-copy")).toBeVisible();
  await expect(page.locator('section[aria-label="Social"]')).toBeVisible();
  await expect(
    page.getByRole("button", { name: /abrir chat do portfolio/i }),
  ).toBeVisible();
  await expect(page.locator('.pixel-hero a[href="#about"]')).toBeVisible();
}

async function expectMobilePanelContentUnclipped(page: Page) {
  const panelContent = await page
    .locator(".pixel-layer-panels")
    .evaluate((image) => {
      const rect = image.getBoundingClientRect();
      const asset = image as HTMLImageElement;
      const contentBounds = {
        left: 570,
        right: 920,
        top: 120,
        bottom: 700,
      };
      const scaleX = rect.width / asset.naturalWidth;
      const scaleY = rect.height / asset.naturalHeight;

      return {
        left: rect.left + contentBounds.left * scaleX,
        right: rect.left + contentBounds.right * scaleX,
        top: rect.top + contentBounds.top * scaleY,
        bottom: rect.top + contentBounds.bottom * scaleY,
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
      };
    });

  expect(
    panelContent.left,
    "the first opaque Code panel column must remain inside the viewport",
  ).toBeGreaterThanOrEqual(0);
  expect(
    panelContent.right,
    "the last opaque Code/AWS panel column must remain inside the viewport",
  ).toBeLessThanOrEqual(panelContent.viewportWidth);
  expect(panelContent.top).toBeGreaterThanOrEqual(0);
  expect(panelContent.bottom).toBeLessThanOrEqual(panelContent.viewportHeight);
  console.log(
    `[hero-visual-audit] mobile panel opaque bounds: left=${panelContent.left.toFixed(3)}px, right=${panelContent.right.toFixed(3)}px, top=${panelContent.top.toFixed(3)}px, bottom=${panelContent.bottom.toFixed(3)}px`,
  );
}

async function readLayerGeometry(page: Page): Promise<LayerGeometry> {
  return page.evaluate(() => {
    const getElement = (selector: string) => {
      const element = document.querySelector<HTMLElement>(selector);

      if (!element) {
        throw new Error(`Missing required hero element: ${selector}`);
      }

      return element;
    };
    const asBox = (element: HTMLElement) => {
      const rect = element.getBoundingClientRect();
      return {
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
      };
    };
    const readTranslateY = (element: HTMLElement) => {
      const transform = getComputedStyle(element).transform;
      return transform === "none"
        ? 0
        : new DOMMatrixReadOnly(transform).m42;
    };
    const scene = getElement(".pixel-hero-scene");
    const canvas = getElement(".pixel-hero-canvas");
    const mobileBackgroundCanvas = getElement(
      ".pixel-hero-mobile-background-canvas",
    );
    const desktopBackground = getElement(".pixel-hero-tall-background");
    const mobileBackground = getElement(".pixel-layer-background");
    const usesDesktopBackground =
      getComputedStyle(desktopBackground).display !== "none";
    const background = usesDesktopBackground
      ? desktopBackground
      : mobileBackground;
    const foreground = getElement(".pixel-layer-foreground");
    const center = getElement("[data-hero-motion-group]");

    return {
      scene: asBox(scene),
      canvas: asBox(canvas),
      background: asBox(background),
      mobileBackgroundCanvas: asBox(mobileBackgroundCanvas),
      foreground: asBox(foreground),
      center: asBox(center),
      backgroundKind: usesDesktopBackground
        ? "desktop-tall"
        : "mobile-canvas",
      backgroundTransform: getComputedStyle(background).transform,
      foregroundTransform: getComputedStyle(foreground).transform,
      centerTranslateY: readTranslateY(center),
    };
  });
}

function expectFixedOuterLayers(geometry: LayerGeometry) {
  const closeTo = (actual: number, expected: number) => {
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);
  };

  expect(geometry.foregroundTransform).toBe("none");
  closeTo(geometry.foreground.x, geometry.canvas.x);
  closeTo(geometry.foreground.y, geometry.canvas.y);
  closeTo(geometry.foreground.width, geometry.canvas.width);
  closeTo(geometry.foreground.height, geometry.canvas.height);

  if (geometry.backgroundKind === "desktop-tall") {
    expect(geometry.mobileBackgroundCanvas.width).toBe(0);
    expect(geometry.mobileBackgroundCanvas.height).toBe(0);
    closeTo(geometry.background.x, geometry.canvas.x);
    closeTo(geometry.background.width, geometry.canvas.width);
    closeTo(
      geometry.background.y + geometry.background.height,
      geometry.canvas.y + geometry.canvas.height,
    );
    expect(geometry.background.y).toBeLessThanOrEqual(geometry.scene.y + 1);
    expect(geometry.background.height).toBeGreaterThanOrEqual(
      geometry.scene.height,
    );
    return;
  }

  expect(geometry.backgroundTransform).toBe("none");
  closeTo(geometry.background.x, geometry.canvas.x);
  closeTo(geometry.background.y, geometry.canvas.y);
  closeTo(geometry.background.width, geometry.canvas.width);
  closeTo(geometry.background.height, geometry.canvas.height);
  closeTo(geometry.mobileBackgroundCanvas.x, geometry.background.x);
  closeTo(geometry.mobileBackgroundCanvas.y, geometry.background.y);
  closeTo(
    geometry.mobileBackgroundCanvas.width,
    geometry.background.width,
  );
  closeTo(
    geometry.mobileBackgroundCanvas.height,
    geometry.background.height,
  );
}

function expectCenterGroupAligned(geometry: LayerGeometry) {
  const closeTo = (actual: number, expected: number) => {
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(1);
  };

  closeTo(geometry.center.x, geometry.canvas.x);
  closeTo(
    geometry.center.y,
    geometry.canvas.y + geometry.centerTranslateY,
  );
  closeTo(geometry.center.width, geometry.canvas.width);
  closeTo(geometry.center.height, geometry.canvas.height);
}

async function scrollAndWaitForSpring(page: Page, targetY: number) {
  await page.evaluate((y) => {
    window.scrollTo({ top: y, behavior: "instant" as ScrollBehavior });
  }, targetY);
  await expect
    .poll(() => page.evaluate(() => Math.round(window.scrollY)))
    .toBe(targetY);

  const group = page.locator("[data-hero-motion-group]");
  let previous: number | undefined;
  let stableSamples = 0;
  let observedMotion = false;
  let settledTranslateY = 0;

  await expect
    .poll(
      async () => {
        settledTranslateY = await group.evaluate((element) => {
          const transform = getComputedStyle(element).transform;
          return transform === "none"
            ? 0
            : new DOMMatrixReadOnly(transform).m42;
        });
        observedMotion ||= settledTranslateY > 0.05;

        if (
          observedMotion &&
          previous !== undefined &&
          Math.abs(settledTranslateY - previous) <= 0.02
        ) {
          stableSamples += 1;
        } else {
          stableSamples = 0;
        }

        previous = settledTranslateY;
        return stableSamples;
      },
      {
        intervals: [50],
        timeout: 8_000,
        message: "the hero spring should settle across consecutive samples",
      },
    )
    .toBeGreaterThanOrEqual(4);

  expect(settledTranslateY).toBeGreaterThan(0);
  expect(settledTranslateY).toBeLessThanOrEqual(12.1);
  console.log(
    `[hero-visual-audit] spring settled after scrollY=${targetY}: translateY=${settledTranslateY.toFixed(3)}px`,
  );
  return settledTranslateY;
}

async function expectNoContentOcclusion(page: Page) {
  const projectsCta = page.locator('.pixel-hero-copy a[href="#projects"]');
  const contactCta = page.locator('.pixel-hero-copy a[href="#contact"]');
  const socialContent = page.locator(
    'section[aria-label="Social"] [data-overlay-safe-content] strong, section[aria-label="Social"] [data-overlay-safe-content] strong + span',
  );
  const overlays = [
    page.locator("body > header"),
    page.locator('.pixel-hero a[href="#about"]'),
    page.getByRole("button", { name: /abrir chat do portfolio/i }),
    page.getByRole("button", { name: "Voltar ao topo" }),
  ];

  await expect(projectsCta).toBeVisible();
  await expect(contactCta).toBeVisible();

  const protectedContent = [
    projectsCta,
    contactCta,
    ...(await socialContent.all()),
  ];

  for (const content of protectedContent) {
    for (const overlay of overlays) {
      if (!(await content.isVisible()) || !(await overlay.isVisible())) {
        continue;
      }

      const overlapArea = await intersectionArea(content, overlay);
      expect(
        overlapArea,
        `protected content ${await content.evaluate((element) => element.textContent?.trim() || element.tagName)} must not be covered by ${await overlay.evaluate((element) => element.getAttribute("aria-label") || element.tagName)}`,
      ).toBe(0);
    }
  }
}

async function intersectionArea(first: Locator, second: Locator) {
  const [firstBox, secondBox] = await Promise.all([
    first.boundingBox(),
    second.boundingBox(),
  ]);

  if (!firstBox || !secondBox) {
    return 0;
  }

  const width = Math.max(
    0,
    Math.min(firstBox.x + firstBox.width, secondBox.x + secondBox.width) -
      Math.max(firstBox.x, secondBox.x),
  );
  const height = Math.max(
    0,
    Math.min(firstBox.y + firstBox.height, secondBox.y + secondBox.height) -
      Math.max(firstBox.y, secondBox.y),
  );

  return width * height;
}

async function readRevealState(reveal: Locator): Promise<RevealState> {
  return reveal.evaluate((element) => {
    const styles = getComputedStyle(element);
    const transform = styles.transform;

    return {
      opacity: Number.parseFloat(styles.opacity),
      transform,
      translateY:
        transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42,
    };
  });
}

async function capture(page: Page, fileName: string) {
  await page.screenshot({
    path: path.join(auditDir, fileName),
    scale: "css",
  });
}

test("captures integrated desktop hero at the top", async ({ page }) => {
  await gotoReady(page, { width: 1440, height: 900 });
  await expect(page.locator(".pixel-hero-scene")).toHaveAttribute(
    "data-motion",
    "active",
  );
  await expectPanelAsset(page, "panels-desktop-base-v3.webp");

  const geometry = await readLayerGeometry(page);
  expectFixedOuterLayers(geometry);
  expectCenterGroupAligned(geometry);
  expect(Math.abs(geometry.centerTranslateY)).toBeLessThanOrEqual(0.01);
  await expectNoContentOcclusion(page);

  await capture(page, "integrated-desktop-top.png");
});

test("captures the complete integrated product at 1280x800", async ({
  page,
}) => {
  await gotoReady(page, { width: 1280, height: 800 });
  await expectPanelAsset(page, "panels-desktop-base-v3.webp");
  await expectIntegratedProductVisible(page);

  const geometry = await readLayerGeometry(page);
  expectFixedOuterLayers(geometry);
  expectCenterGroupAligned(geometry);
  expect(Math.abs(geometry.centerTranslateY)).toBeLessThanOrEqual(0.01);
  await expectNoContentOcclusion(page);

  await capture(page, "integrated-desktop-1280x800.png");
});

test("captures integrated desktop hero after its spring settles", async ({
  page,
}) => {
  await gotoReady(page, { width: 1440, height: 900 });
  await expectPanelAsset(page, "panels-desktop-base-v3.webp");
  await scrollAndWaitForSpring(page, 320);

  const geometry = await readLayerGeometry(page);
  expectFixedOuterLayers(geometry);
  expectCenterGroupAligned(geometry);
  await expectNoContentOcclusion(page);

  await capture(page, "integrated-desktop-scroll.png");
});

test("captures integrated mobile hero at the top", async ({ page }) => {
  await gotoReady(page, { width: 390, height: 844 });
  await expect(page.locator(".pixel-hero-scene")).toHaveAttribute(
    "data-motion",
    "active",
  );
  await expectPanelAsset(page, "panels-mobile-v2.webp");
  await expectMobilePanelContentUnclipped(page);

  const geometry = await readLayerGeometry(page);
  expectFixedOuterLayers(geometry);
  expectCenterGroupAligned(geometry);
  expect(Math.abs(geometry.centerTranslateY)).toBeLessThanOrEqual(0.01);
  await expectNoContentOcclusion(page);

  await capture(page, "integrated-mobile-top.png");
});

test("captures the complete integrated product at 360x800 without clipping mobile panels", async ({
  page,
}) => {
  await gotoReady(page, { width: 360, height: 800 });
  await expectPanelAsset(page, "panels-mobile-v2.webp");
  await expectIntegratedProductVisible(page);

  await page.evaluate(() => {
    const hero = document.querySelector<HTMLElement>(".pixel-hero");
    document.documentElement.style.scrollBehavior = "auto";
    if (hero) {
      window.scrollTo(0, Math.max(0, hero.offsetHeight - window.innerHeight));
    }
  });

  await expectMobilePanelContentUnclipped(page);

  const geometry = await readLayerGeometry(page);
  expectFixedOuterLayers(geometry);
  expectCenterGroupAligned(geometry);
  expect(Math.abs(geometry.centerTranslateY)).toBeLessThanOrEqual(0.01);
  await expectNoContentOcclusion(page);

  await capture(page, "integrated-mobile-360x800.png");
});

test("keeps mobile hero actions above the pixel art on compact screens", async ({
  page,
}) => {
  await gotoReady(page, { width: 375, height: 667 });

  const actions = page.locator(".pixel-hero-cta").first().locator("..");
  const canvas = page.locator(".pixel-hero-canvas");
  const [actionsBox, canvasBox] = await Promise.all([
    actions.boundingBox(),
    canvas.boundingBox(),
  ]);

  expect(actionsBox).not.toBeNull();
  expect(canvasBox).not.toBeNull();
  expect(actionsBox!.y + actionsBox!.height).toBeLessThanOrEqual(canvasBox!.y);
  await expect(page.locator("[data-pixel-cloud]")).toHaveCount(2);
  await capture(page, "integrated-mobile-375x667-clouds.png");
});

test("captures integrated mobile hero after its spring settles", async ({
  page,
}) => {
  await gotoReady(page, { width: 390, height: 844 });
  await expectPanelAsset(page, "panels-mobile-v2.webp");
  await scrollAndWaitForSpring(page, 240);

  const geometry = await readLayerGeometry(page);
  expectFixedOuterLayers(geometry);
  expectCenterGroupAligned(geometry);
  await expectNoContentOcclusion(page);

  await capture(page, "integrated-mobile-scroll.png");
});

test("captures the static reduced-motion hero", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await gotoReady(page, { width: 1440, height: 900 });

  const scene = page.locator(".pixel-hero-scene");
  const centerGroup = page.locator("[data-hero-motion-group]");
  await expect(scene).toHaveAttribute("data-motion", "static");
  await expect(centerGroup).toHaveCSS("transform", "none");
  await expectPanelAsset(page, "panels-desktop-base-v3.webp");
  const geometry = await readLayerGeometry(page);
  expectFixedOuterLayers(geometry);
  expectCenterGroupAligned(geometry);
  expect(Math.abs(geometry.centerTranslateY)).toBeLessThanOrEqual(0.01);
  await expectNoContentOcclusion(page);

  await capture(page, "integrated-reduced-motion.png");
});

test("captures About after its continuous reveal completes", async ({
  page,
}) => {
  await gotoReady(page, { width: 1440, height: 900 });

  const about = page.locator("#about");
  const reveal = about.locator("[data-section-reveal]");
  await expect(reveal).toHaveAttribute("data-motion-ready", "true");
  const initialState = await readRevealState(reveal);
  expect(initialState.opacity).toBeLessThanOrEqual(0.01);
  expect(initialState.translateY).toBeGreaterThanOrEqual(15);

  const revealSamples = await reveal.evaluate(async (element) => {
    const readState = () => {
      const styles = getComputedStyle(element);
      const transform = styles.transform;

      return {
        opacity: Number.parseFloat(styles.opacity),
        transform,
        translateY:
          transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42,
      };
    };
    const samples = [readState()];
    const startedAt = performance.now();

    element.closest("section")?.scrollIntoView({
      behavior: "instant" as ScrollBehavior,
      block: "start",
    });

    await new Promise<void>((resolve) => {
      const sampleFrame = () => {
        samples.push(readState());

        if (performance.now() - startedAt >= 600) {
          resolve();
          return;
        }

        requestAnimationFrame(sampleFrame);
      };

      requestAnimationFrame(sampleFrame);
    });

    return samples;
  });
  const intermediateOpacities = revealSamples.filter(
    ({ opacity }) => opacity > 0.01 && opacity < 0.99,
  );
  const uniqueOpacities = new Set(
    revealSamples.map(({ opacity }) => opacity.toFixed(3)),
  );
  const opacityRegressions: Array<{
    previous: RevealState;
    current: RevealState;
  }> = [];
  const translationRegressions: Array<{
    previous: RevealState;
    current: RevealState;
  }> = [];

  for (let index = 1; index < revealSamples.length; index += 1) {
    if (
      revealSamples[index].opacity + 0.001 <
      revealSamples[index - 1].opacity
    ) {
      opacityRegressions.push({
        previous: revealSamples[index - 1],
        current: revealSamples[index],
      });
    }
    if (
      revealSamples[index].translateY - 0.01 >
      revealSamples[index - 1].translateY
    ) {
      translationRegressions.push({
        previous: revealSamples[index - 1],
        current: revealSamples[index],
      });
    }
  }

  await expect
    .poll(async () => {
      const state = await readRevealState(reveal);
      return (
        Math.abs(state.opacity - 1) <= 0.001 &&
        (state.transform === "none" || Math.abs(state.translateY) <= 0.01)
      );
    })
    .toBe(true);

  const finalState = await readRevealState(reveal);
  console.log(
    `[hero-visual-audit] About reveal: ${revealSamples.length} frame samples, ${uniqueOpacities.size} unique opacity values, ${opacityRegressions.length} opacity regressions; final opacity=${finalState.opacity.toFixed(3)}, translateY=${finalState.translateY.toFixed(3)}px`,
  );
  await expect(
    about.getByRole("heading", { name: "Sobre mim", exact: true }),
  ).toBeVisible();

  await capture(page, "integrated-section-reveal.png");

  expect(intermediateOpacities.length).toBeGreaterThan(3);
  expect(uniqueOpacities.size).toBeGreaterThan(6);
  expect(
    opacityRegressions,
    "reveal opacity should progress continuously without stepping backward",
  ).toEqual([]);
  expect(
    translationRegressions,
    "reveal translation should progress continuously toward zero",
  ).toEqual([]);
});
