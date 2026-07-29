import { expect, test, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const reviewPath = path.resolve(
  repoRoot,
  "design-assets/pixel/hero-revision/review.html"
);
const reviewUrl = pathToFileURL(reviewPath).href;
const auditDir = path.resolve(
  repoRoot,
  "design-assets/pixel/hero-revision/audit"
);

const viewports = [
  { name: "desktop-1440x900", width: 1440, height: 900 },
  { name: "desktop-1280x800", width: 1280, height: 800 },
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "mobile-360x800", width: 360, height: 800 },
] as const;

async function imageFailures(page: Page) {
  return page.locator("#asset-review img").evaluateAll((images) =>
    images
      .filter((image) => {
        const asset = image as HTMLImageElement;
        return (
          !asset.complete ||
          asset.naturalWidth !== 1942 ||
          asset.naturalHeight !== 809
        );
      })
      .map((image) => {
        const asset = image as HTMLImageElement;
        return {
          src: asset.currentSrc || asset.src,
          complete: asset.complete,
          naturalWidth: asset.naturalWidth,
          naturalHeight: asset.naturalHeight,
        };
      })
  );
}

async function readMobilePanelBounds(page: Page) {
  return page.locator(".review-panels").evaluate((image) => {
    const rect = image.getBoundingClientRect();
    const asset = image as HTMLImageElement;
    const scaleX = rect.width / asset.naturalWidth;

    return {
      left: rect.left + 570 * scaleX,
      right: rect.left + 920 * scaleX,
      viewportWidth: window.innerWidth,
    };
  });
}

test.beforeAll(async () => {
  await mkdir(auditDir, { recursive: true });
});

for (const viewport of viewports) {
  test(`captures approved raster composition at ${viewport.name}`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: viewport.width,
      height: viewport.height,
    });
    await page.goto(reviewUrl);

    await expect(page.locator("#asset-review")).toBeVisible();
    await expect(page.locator("#asset-review img")).toHaveCount(5);

    const brokenImages = await imageFailures(page);
    expect(brokenImages).toEqual([]);

    const expectedPanelAsset =
      viewport.width <= 767
        ? "panels-mobile-v2.webp"
        : "panels-desktop-v2.webp";
    await expect
      .poll(async () => {
        const currentSrc = await page
          .locator(".review-panels")
          .evaluate((image) => (image as HTMLImageElement).currentSrc);
        return path.basename(fileURLToPath(currentSrc));
      })
      .toBe(expectedPanelAsset);

    if (viewport.width <= 767) {
      const panelBounds = await readMobilePanelBounds(page);

      expect(
        panelBounds.left,
        "the first opaque mobile panel column must not be clipped",
      ).toBeGreaterThanOrEqual(0);
      expect(
        panelBounds.right,
        "the last opaque mobile panel column must not be clipped",
      ).toBeLessThanOrEqual(panelBounds.viewportWidth);
      console.log(
        `[hero-assets] ${viewport.name} mobile panel opaque bounds: left=${panelBounds.left.toFixed(3)}px, right=${panelBounds.right.toFixed(3)}px`,
      );
    }

    await page.screenshot({
      fullPage: true,
      path: path.join(auditDir, `${viewport.name}.png`),
      scale: "css",
    });
  });
}
