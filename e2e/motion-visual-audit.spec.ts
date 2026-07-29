import { expect, test, type Page } from "@playwright/test";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const auditDir = path.join(repoRoot, "design-assets/pixel/motion/audit");
const runtimeErrors = new WeakMap<Page, string[]>();

test.beforeAll(async () => {
  await mkdir(auditDir, { recursive: true });
});

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  runtimeErrors.set(page, errors);
  page.on("pageerror", (error) => errors.push(`pageerror: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") {
      errors.push(`console.error: ${message.text()}`);
    }
  });
});

test.afterEach(async ({ page }) => {
  expect(runtimeErrors.get(page) ?? []).toEqual([]);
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
  await expect(page.locator(".pixel-loading-screen")).toBeHidden({
    timeout: 8_000,
  });
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator(".pixel-hero-scene")).toHaveAttribute(
    "data-ambient-motion",
    "running",
  );
  await expect(page.locator("[data-pixel-effect]")).toHaveCount(8);

  const pageWidth = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(pageWidth.scrollWidth).toBeLessThanOrEqual(pageWidth.innerWidth);
}

async function expectEffectAdvances(page: Page, selector: string) {
  const effects = page.locator(selector);
  const readVisiblePosition = () =>
    effects.evaluateAll((nodes) => {
      const visible = nodes.find(
        (node) => getComputedStyle(node).display !== "none",
      );

      if (!visible) {
        throw new Error("No visible ambient effect found.");
      }

      return getComputedStyle(visible).backgroundPosition;
    });
  const initial = await readVisiblePosition();

  await expect
    .poll(readVisiblePosition, { timeout: 4_000 })
    .not.toBe(initial);
}

async function expectAllEffectsAdvance(page: Page, includeLighthouse: boolean) {
  await expectEffectAdvances(page, ".pixel-effect-steam");
  await expectEffectAdvances(page, ".pixel-effect-water");
  await expectEffectAdvances(page, ".pixel-effect-terminal");
  await expectBlinkAdvances(page);

  if (includeLighthouse) {
    await expectEffectAdvances(page, ".pixel-effect-lighthouse");
  }
}

async function expectBlinkAdvances(page: Page) {
  const blink = page.locator(".pixel-effect-character-blink");
  const initial = await blink.evaluate(
    (element) => getComputedStyle(element).backgroundPosition,
  );

  await expect
    .poll(
      () =>
        blink.evaluate(
          (element) => getComputedStyle(element).backgroundPosition,
        ),
      {
        timeout: 6_000,
        intervals: Array.from({ length: 150 }, () => 40),
      },
    )
    .not.toBe(initial);
}

async function captureHero(
  page: Page,
  name: string,
  viewport: { width: number; height: number },
) {
  await gotoReady(page, viewport);
  await expectAllEffectsAdvance(page, viewport.width >= 768);
  await page.screenshot({
    path: path.join(auditDir, `${name}.png`),
    scale: "css",
  });
}

async function expectRevealAtRest(page: Page, sectionSelector: string) {
  const reveal = page.locator(`${sectionSelector} [data-section-reveal]`);

  await expect
    .poll(
      () =>
        reveal.evaluate((element) => {
          const style = getComputedStyle(element);
          const translateY =
            style.transform === "none"
              ? 0
              : new DOMMatrixReadOnly(style.transform).m42;

          return (
            Number.parseFloat(style.opacity) >= 0.999 &&
            Math.abs(translateY) <= 0.01
          );
        }),
      { timeout: 4_000 },
    )
    .toBe(true);
}

test("captures animated hero at 1440x900", async ({ page }) => {
  await captureHero(page, "integrated-desktop-1440x900", {
    width: 1440,
    height: 900,
  });
});

test("captures animated hero at 1280x800", async ({ page }) => {
  await captureHero(page, "integrated-desktop-1280x800", {
    width: 1280,
    height: 800,
  });
});

test("captures animated hero at 390x844", async ({ page }) => {
  await captureHero(page, "integrated-mobile-390x844", {
    width: 390,
    height: 844,
  });
});

test("captures animated hero at 360x800", async ({ page }) => {
  await captureHero(page, "integrated-mobile-360x800", {
    width: 360,
    height: 800,
  });
});

test("pauses hero effects outside the viewport", async ({ page }) => {
  await gotoReady(page, { width: 1440, height: 900 });
  await page.locator("#projects").scrollIntoViewIfNeeded();
  const scene = page.locator(".pixel-hero-scene");
  const steam = page.locator(".pixel-effect-steam");

  await expect(scene).toHaveAttribute("data-ambient-motion", "paused");
  const first = await steam.evaluate(
    (element) => getComputedStyle(element).backgroundPosition,
  );
  await page.waitForTimeout(1_000);
  const second = await steam.evaluate(
    (element) => getComputedStyle(element).backgroundPosition,
  );

  expect(second).toBe(first);
});

test("keeps all effects static with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/pt");
  await page.addStyleTag({
    content: "nextjs-portal { display: none !important; }",
  });
  await expect(page.locator(".pixel-loading-screen")).toBeHidden({
    timeout: 8_000,
  });
  const scene = page.locator(".pixel-hero-scene");
  const effects = page.locator(".pixel-ambient-effect");

  await expect(scene).toHaveAttribute("data-ambient-motion", "static");
  await expect(effects).toHaveCount(8);
  const first = await effects.evaluateAll((nodes) =>
    nodes.map((node) => getComputedStyle(node).backgroundPosition),
  );
  await page.waitForTimeout(1_000);
  const second = await effects.evaluateAll((nodes) =>
    nodes.map((node) => getComputedStyle(node).backgroundPosition),
  );
  expect(second).toEqual(first);

  await page.screenshot({
    path: path.join(auditDir, "integrated-reduced-motion.png"),
    scale: "css",
  });
});

test("captures the approved closed-eye frame on desktop and mobile", async ({
  page,
}) => {
  for (const viewport of [
    { name: "desktop-1440x900", width: 1440, height: 900 },
    { name: "mobile-390x844", width: 390, height: 844 },
  ]) {
    await gotoReady(page, { width: viewport.width, height: viewport.height });
    await page.addStyleTag({
      content: `
        .pixel-effect-character-blink {
          animation: none !important;
          background-position-x: 50% !important;
        }
      `,
    });
    const blink = page.locator(".pixel-effect-character-blink");

    await expect
      .poll(() =>
        blink.evaluate(
          (element) => getComputedStyle(element).backgroundPositionX,
        ),
      )
      .toBe("50%");
    await expect(blink).toBeVisible();
    await page.screenshot({
      path: path.join(
        auditDir,
        `integrated-character-blink-closed-${viewport.name}.png`,
      ),
      scale: "css",
    });
  }
});

test("captures About assembly and project hover", async ({ page }) => {
  await gotoReady(page, { width: 1440, height: 900 });
  const about = page.locator("#about");
  await about.scrollIntoViewIfNeeded();
  await expect(
    about.locator("[data-section-reveal]"),
  ).toHaveAttribute("data-motion-entered", "true");
  await expectRevealAtRest(page, "#about");
  await page.screenshot({
    path: path.join(auditDir, "integrated-about.png"),
    scale: "css",
  });

  const projects = page.locator("#projects");
  await projects.scrollIntoViewIfNeeded();
  await expectRevealAtRest(page, "#projects");
  await projects.locator("[data-project-motion-card]").first().hover();
  await page.screenshot({
    path: path.join(auditDir, "integrated-project-hover.png"),
    scale: "css",
  });
});

test("captures Stack interaction and Contact ambience", async ({ page }) => {
  await gotoReady(page, { width: 1440, height: 900 });
  const stack = page.locator("#stack");
  await stack.scrollIntoViewIfNeeded();
  await expectRevealAtRest(page, "#stack");
  await stack.locator(".pixel-tech-card").first().hover();
  await page.screenshot({
    path: path.join(auditDir, "integrated-stack-hover.png"),
    scale: "css",
  });

  const contact = page.locator("#contact");
  await contact.scrollIntoViewIfNeeded();
  await expectRevealAtRest(page, "#contact");
  await expect(contact.locator("[data-contact-raster-lights]")).toBeVisible();
  await page.screenshot({
    path: path.join(auditDir, "integrated-contact.png"),
    scale: "css",
  });
});
