import { expect, test, type Page } from "@playwright/test";

async function waitForLoadingScreen(page: Page) {
  await expect(page.getByRole("status")).toBeHidden();
}

test("renders the complete Portuguese portfolio", async ({ page }) => {
  await page.goto("/pt");

  await expect(
    page.getByRole("heading", { level: 1, name: "Nasser Caixeta" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Conheça meu GitHub/ }).first()
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: /Conecte-se no LinkedIn/ }).first()
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Sobre mim", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Projetos", exact: true })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /Minha Stack|Tecnologias/ })
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Vamos trabalhar juntos?", exact: true })
  ).toBeVisible();
});

test("switches from Portuguese to English", async ({ page }) => {
  await page.goto("/pt");
  await waitForLoadingScreen(page);

  const englishLink = page
    .locator("a:visible")
    .filter({ hasText: /^EN$/ });
  if (!(await englishLink.isVisible())) {
    await page
      .getByRole("button", { name: "Alternar menu", expanded: false })
      .click();
  }

  await englishLink.click();

  await expect(page).toHaveURL(/\/en(?:#.*)?$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
  await expect(
    page.getByRole("heading", { name: "About me", exact: true })
  ).toBeVisible();
});

test("keeps the hero understandable with reduced motion", async ({ page }) => {
  const runtimeErrors: string[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      runtimeErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => {
    runtimeErrors.push(error.message);
  });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/pt");
  await waitForLoadingScreen(page);

  await expect(
    page.getByRole("heading", { level: 1, name: "Nasser Caixeta" })
  ).toBeVisible();
  await expect(
    page.getByRole("img", {
      name: "Cena pixel-art de desenvolvimento",
    })
  ).toBeVisible();

  const scene = page.locator(".pixel-hero-scene");
  const heroGroup = page.locator("[data-hero-motion-group]");
  const reveals = page.locator("[data-section-reveal]");

  await expect(scene).toHaveAttribute("data-motion", "static");
  await expect(scene).toHaveAttribute("data-ambient-motion", "static");
  await expect(heroGroup).toHaveCSS("transform", "none");
  await expect(reveals).toHaveCount(4);
  for (let index = 0; index < 4; index += 1) {
    await expect(reveals.nth(index)).toHaveAttribute(
      "data-motion-ready",
      "true",
    );
    await expect(reveals.nth(index)).not.toHaveCSS("opacity", "0");
  }

  expect(
    runtimeErrors.filter((message) =>
      /hydration|mismatch|react error #418/i.test(message),
    ),
  ).toEqual([]);
});

test("runs hero ambience only while the scene is visible", async ({ page }) => {
  await page.goto("/pt");
  await page.locator(".pixel-loading-screen").waitFor({ state: "hidden" });

  const scene = page.locator(".pixel-hero-scene");
  const effects = scene.locator(".pixel-ambient-effect");

  await expect(scene).toHaveAttribute("data-ambient-motion", "running");
  await expect(effects).not.toHaveCount(0);

  await page.locator("#projects").scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-ambient-motion", "paused");

  await page.locator(".pixel-hero").scrollIntoViewIfNeeded();
  await expect(scene).toHaveAttribute("data-ambient-motion", "running");
});

test("reveals Projects in a short viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 400 });
  await page.goto("/pt");
  await waitForLoadingScreen(page);

  const projects = page.locator("#projects");
  const reveal = projects.locator("[data-section-reveal]");

  await reveal.scrollIntoViewIfNeeded();
  await expect(reveal).toHaveAttribute("data-motion-ready", "true");
  await expect
    .poll(() =>
      reveal.evaluate((element) =>
        Number.parseFloat(getComputedStyle(element).opacity),
      ),
    )
    .toBeGreaterThan(0);
  await expect(
    projects.getByRole("heading", { name: "Projetos", exact: true }),
  ).toBeVisible();
});

test("keeps later sections visible without JavaScript", async ({
  browser,
  baseURL,
}) => {
  if (!baseURL) {
    throw new Error("The no-JavaScript test requires the configured base URL.");
  }

  const context = await browser.newContext({
    baseURL,
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
  });
  const noJsPage = await context.newPage();

  try {
    await noJsPage.goto("/pt");

    const sections = [
      { id: "about", heading: "Sobre mim" },
      { id: "projects", heading: "Projetos" },
      { id: "stack", heading: "Minha Stack" },
      { id: "contact", heading: "Vamos trabalhar juntos?" },
    ];

    for (const { id, heading } of sections) {
      const section = noJsPage.locator(`#${id}`);
      const reveal = section.locator("[data-section-reveal]");

      await expect(
        section.getByRole("heading", { name: heading, exact: true }),
      ).toBeVisible();
      await expect(reveal).toHaveAttribute("data-motion-ready", "false");
      await expect(reveal).not.toHaveCSS("opacity", "0");
    }

    await expect(
      noJsPage.getByRole("link", { name: "Explorar mais no GitHub" }),
    ).toBeVisible();
    await expect(
      noJsPage.getByRole("link", {
        name: "nassercaixeta.profissional@gmail.com",
      }),
    ).toBeVisible();
  } finally {
    await context.close();
  }
});

test("keeps the hero center layers sized while scrolling", async ({ page }) => {
  await page.goto("/pt");
  await waitForLoadingScreen(page);

  const viewport = page.viewportSize();

  if (!viewport) {
    throw new Error("The hero geometry test requires a fixed viewport.");
  }

  const viewportWidth = viewport.width;
  const isMobile = viewportWidth <= 767;
  const hero = page.locator(".pixel-hero");
  const canvas = page.locator(".pixel-hero-canvas");
  const group = page.locator("[data-hero-motion-group]");
  const panels = page.locator(".pixel-layer-panels");
  const layers = [
    page.locator(".pixel-layer-island"),
    page.locator(".pixel-layer-character"),
    panels,
  ];
  const expectClose = (actual: number, expected: number) => {
    expect(Math.abs(actual - expected)).toBeLessThanOrEqual(2);
  };
  const getBox = async (locator: ReturnType<typeof page.locator>) => {
    const box = await locator.boundingBox();

    if (!box) {
      throw new Error("A hero layer has no measurable bounding box.");
    }

    return box;
  };
  const expectCanvasSize = (box: Awaited<ReturnType<typeof getBox>>) => {
    const expectedWidth = viewportWidth * (isMobile ? 1.78 : 1);

    expectClose(box.width, expectedWidth);
    expectClose(box.height, expectedWidth * (809 / 1942));
  };
  const expectMatchesCanvas = async (
    locator: ReturnType<typeof page.locator>,
    canvasBox: Awaited<ReturnType<typeof getBox>>,
  ) => {
    const box = await getBox(locator);

    expectClose(box.width, canvasBox.width);
    expectClose(box.height, canvasBox.height);
  };

  const initialCanvasBox = await getBox(canvas);
  const heroBox = await getBox(hero);

  expectCanvasSize(initialCanvasBox);
  expectClose(
    initialCanvasBox.x,
    isMobile ? viewportWidth * (0.5 - 0.574 * 1.78) : 0,
  );
  expectClose(
    initialCanvasBox.y + initialCanvasBox.height,
    heroBox.y + heroBox.height,
  );
  await Promise.all(
    [group, ...layers].map((layer) =>
      expectMatchesCanvas(layer, initialCanvasBox),
    ),
  );

  const panelImage = await panels.evaluate((image) => {
    const currentSource = new URL((image as HTMLImageElement).currentSrc);
    const assetPath =
      currentSource.searchParams.get("url") ?? currentSource.pathname;

    return {
      assetName: assetPath.split("/").pop(),
      complete: (image as HTMLImageElement).complete,
      naturalHeight: (image as HTMLImageElement).naturalHeight,
      naturalWidth: (image as HTMLImageElement).naturalWidth,
    };
  });
  expect(panelImage.assetName).toBe(
    isMobile ? "panels-mobile-v2.webp" : "panels-desktop-base-v3.webp",
  );
  expect(panelImage.complete).toBe(true);
  // Next Image serves a responsive optimized derivative (1280px on desktop),
  // so intrinsic dimensions confirm loading without assuming the source width.
  expect(panelImage.naturalWidth).toBeGreaterThan(0);
  expect(panelImage.naturalHeight).toBeGreaterThan(0);

  const pageWidth = await page.evaluate(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  expect(pageWidth.scrollWidth).toBeLessThanOrEqual(pageWidth.innerWidth);

  await page.evaluate(() => window.scrollTo(0, 100));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThanOrEqual(100);
  let groupTranslateY = Number.NaN;
  await expect
    .poll(async () => {
      groupTranslateY = await group.evaluate(
        (element) => new DOMMatrixReadOnly(getComputedStyle(element).transform).m42,
      );

      return (
        Number.isFinite(groupTranslateY) &&
        groupTranslateY > 0 &&
        groupTranslateY <= 12.5
      );
    })
    .toBe(true);

  expect(Number.isFinite(groupTranslateY)).toBe(true);
  expect(groupTranslateY).toBeGreaterThan(0);
  expect(groupTranslateY).toBeLessThanOrEqual(12.5);

  const scrolledCanvasBox = await getBox(canvas);

  expectCanvasSize(scrolledCanvasBox);
  await Promise.all(
    [group, ...layers].map((layer) =>
      expectMatchesCanvas(layer, scrolledCanvasBox),
    ),
  );
});

test("reveals later sections as one continuous group", async ({ page }) => {
  await page.goto("/pt");
  await waitForLoadingScreen(page);

  const sectionIds = ["about", "projects", "stack", "contact"];
  const reveals = page.locator("[data-section-reveal]");
  const readRevealState = async (
    reveal: ReturnType<typeof page.locator>,
  ) =>
    reveal.evaluate((element) => {
      const styles = getComputedStyle(element);
      const transform = styles.transform;

      return {
        opacity: Number.parseFloat(styles.opacity),
        transform,
        translateY:
          transform === "none" ? 0 : new DOMMatrixReadOnly(transform).m42,
      };
    });
  const monitorRevealState = async (
    reveal: ReturnType<typeof page.locator>,
  ) =>
    reveal.evaluate(async (element) => {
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

      await new Promise<void>((resolve) => {
        const sample = () => {
          samples.push(readState());

          if (performance.now() - startedAt >= 500) {
            resolve();
            return;
          }

          requestAnimationFrame(sample);
        };

        requestAnimationFrame(sample);
      });

      return samples;
    });
  const isRevealAtRest = (state: Awaited<ReturnType<typeof readRevealState>>) =>
    Math.abs(state.opacity - 1) <= 0.001 &&
    (state.transform === "none" || Math.abs(state.translateY) <= 0.01);
  const expectRevealAtRest = (
    state: Awaited<ReturnType<typeof readRevealState>>,
  ) => {
    expect(Math.abs(state.opacity - 1)).toBeLessThanOrEqual(0.001);
    expect(
      state.transform === "none" || Math.abs(state.translateY) <= 0.01,
    ).toBe(true);
  };
  const expectRevealSamplesAtRest = (
    samples: Awaited<ReturnType<typeof monitorRevealState>>,
  ) => {
    expect(samples.length).toBeGreaterThan(1);
    expect(samples.every(isRevealAtRest)).toBe(true);
  };

  await expect(reveals).toHaveCount(4);
  await expect(page.locator("[data-section-reveal] [data-section-reveal]")).toHaveCount(
    0,
  );

  for (const id of sectionIds) {
    const section = page.locator(`#${id}`);

    await expect(section.locator("[data-section-reveal]")).toHaveCount(1);
    await expect(section.locator("[data-section-reveal-group]")).toHaveCount(1);
    await expect(
      section.locator(
        "[data-section-reveal] > [data-section-reveal-group]",
      ),
    ).toHaveCount(1);
  }

  for (const id of sectionIds) {
    const reveal = page.locator(`#${id} [data-section-reveal]`);

    await reveal.scrollIntoViewIfNeeded();
    await expect
      .poll(() => readRevealState(reveal).then(isRevealAtRest))
      .toBe(true);
  }

  const projectsReveal = page.locator("#projects [data-section-reveal]");
  const contactReveal = page.locator("#contact [data-section-reveal]");

  await projectsReveal.scrollIntoViewIfNeeded();
  await expect
    .poll(() => readRevealState(projectsReveal).then(isRevealAtRest))
    .toBe(true);
  await contactReveal.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      projectsReveal.evaluate((element) => {
        const rect = element.getBoundingClientRect();

        return rect.bottom < 0 || rect.top > window.innerHeight;
      }),
    )
    .toBe(true);
  expectRevealAtRest(await readRevealState(projectsReveal));
  expectRevealSamplesAtRest(await monitorRevealState(projectsReveal));
  await projectsReveal.scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      projectsReveal.evaluate((element) => {
        const rect = element.getBoundingClientRect();

        return rect.top < window.innerHeight && rect.bottom > 0;
      }),
    )
    .toBe(true);
  expectRevealAtRest(await readRevealState(projectsReveal));
  expectRevealSamplesAtRest(await monitorRevealState(projectsReveal));
});

test("localizes an unknown English project route", async ({ page }) => {
  await page.goto("/en/projects/slug-inexistente");

  await expect(
    page.getByRole("heading", { level: 1, name: "Page not found" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Back to home" })
  ).toHaveAttribute("href", "/en");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
});

test("falls back to Portuguese for an unsupported locale", async ({ page }) => {
  await page.goto("/fr");

  await expect(
    page.getByRole("heading", { level: 1, name: "Página não encontrada" })
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Voltar ao início" })
  ).toHaveAttribute("href", "/pt");
  await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
});

test(
  "moves keyboard users directly to the main content",
  async ({ page }, testInfo) => {
    await page.goto("/pt");
    await waitForLoadingScreen(page);

    const skipLink = page.getByRole("link", {
      name: "Pular para o conteúdo",
    });
    const main = page.locator("#main-content");

    if (testInfo.project.use.isMobile) {
      await skipLink.focus();
    } else {
      await page.keyboard.press("Tab");
    }

    await expect(skipLink).toBeFocused();
    await page.keyboard.press("Enter");

    await expect(page).toHaveURL(/\/pt#main-content$/);
    await expect(main).toBeFocused();
  }
);
