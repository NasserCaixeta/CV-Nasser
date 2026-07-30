import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";

const { motionCapture, reducedMotion } = vi.hoisted(() => ({
  motionCapture: {
    input: undefined as unknown,
    output: undefined as unknown,
    spring: undefined as unknown,
    scroll: undefined as unknown,
  },
  reducedMotion: { value: false },
}));

vi.mock("framer-motion", async () => {
  const React = await import("react");

  return {
    motion: {
      div: React.forwardRef<
        HTMLDivElement,
        React.HTMLAttributes<HTMLDivElement> & {
          style?: React.CSSProperties & { y?: unknown };
        }
      >(function MotionDiv({ children, style, ...props }, ref) {
        return React.createElement(
          "div",
          { ...props, ref, "data-motion-y": String(style?.y) },
          children,
        );
      }),
    },
    useReducedMotion: () => reducedMotion.value,
    useScroll: (options: unknown) => {
      motionCapture.scroll = options;
      return { scrollYProgress: "scroll-progress" };
    },
    useTransform: (_value: unknown, input: unknown, output: unknown) => {
      motionCapture.input = input;
      motionCapture.output = output;
      return "bounded-y";
    },
    useSpring: (value: unknown, config: unknown) => {
      motionCapture.spring = { value, config };
      return "spring-y";
    },
  };
});

import { PixelHeroScene } from "./PixelHeroScene";

describe("PixelHeroScene", () => {
  afterEach(() => {
    reducedMotion.value = false;
  });

  it("mantém a cena raster em camadas completas sem efeitos artificiais", () => {
    const { container } = render(<PixelHeroScene ariaLabel="Cena" />);

    expect(
      Array.from(container.querySelectorAll("img")).map((image) =>
        image.getAttribute("src"),
      ),
    ).toEqual([
      "/images/pixel/hero/background-tall-desktop-v3.webp",
      "/images/pixel/hero/background-clean.webp",
      "/images/pixel/motion/cloud-wide.webp",
      "/images/pixel/motion/cloud-small.webp",
      "/images/pixel/hero/center-island-v2.webp",
      "/images/pixel/hero/character-desk-v2.webp",
      "/images/pixel/hero/panels-desktop-base-v3.webp",
      "/images/pixel/hero/panels-desktop-left-v3.webp",
      "/images/pixel/hero/foreground.webp",
    ]);
    const group = container.querySelector<HTMLElement>(
      "[data-hero-motion-group]",
    );
    const background = container.querySelector<HTMLElement>(
      ".pixel-layer-background",
    );
    const island = container.querySelector<HTMLElement>(".pixel-layer-island");
    const character = container.querySelector<HTMLElement>(
      ".pixel-layer-character",
    );
    const panel = container.querySelector<HTMLElement>(".pixel-layer-panels");
    const foreground = container.querySelector<HTMLElement>(
      ".pixel-layer-foreground",
    );
    const picture = container.querySelector<HTMLElement>(
      ".pixel-hero-panel-picture",
    );
    const source = container.querySelector<HTMLElement>("source");
    const leftPanelGroup = container.querySelector<HTMLElement>(
      ".pixel-hero-left-panel-group",
    );
    const leftPanels = container.querySelector<HTMLElement>(
      ".pixel-hero-left-panels",
    );
    const blink = container.querySelector<HTMLElement>(
      "[data-pixel-effect='blink']",
    );
    const mobileBackground = container.querySelector<HTMLElement>(
      ".pixel-hero-mobile-background-canvas",
    );
    const cloudLayer = container.querySelector<HTMLElement>(
      ".pixel-cloud-layer",
    );
    const canvas = container.querySelector<HTMLElement>(
      ".pixel-hero-canvas",
    );

    if (
      !group ||
      !background ||
      !island ||
      !character ||
      !panel ||
      !foreground ||
      !picture ||
      !source ||
      !leftPanelGroup ||
      !leftPanels ||
      !blink ||
      !mobileBackground ||
      !cloudLayer ||
      !canvas
    ) {
      throw new Error("A arquitetura de camadas do hero está incompleta.");
    }

    expect(mobileBackground).toContainElement(background);
    expect(canvas.contains(background)).toBe(false);
    expect(cloudLayer).toHaveAttribute(
      "data-ambient-motion",
      expect.stringMatching(/running|paused|static/),
    );
    expect(
      mobileBackground.compareDocumentPosition(cloudLayer) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      cloudLayer.compareDocumentPosition(canvas) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(source).toHaveAttribute(
      "srcset",
      "/images/pixel/hero/panels-mobile-v2.webp",
    );
    expect(source).toHaveAttribute("media", "(max-width: 767px)");
    expect(container.querySelectorAll("[data-hero-motion-group]")).toHaveLength(1);
    expect(group).toHaveClass("absolute", "inset-0");
    expect(group).toContainElement(island);
    expect(group).toContainElement(character);
    expect(group).toContainElement(panel);
    expect(group).toContainElement(leftPanelGroup);
    expect(leftPanelGroup).toContainElement(leftPanels);
    expect(leftPanelGroup).toHaveAttribute(
      "data-ambient-motion",
      expect.stringMatching(/running|paused|static/),
    );
    expect(
      leftPanelGroup.querySelectorAll("[data-pixel-effect='terminal']"),
    ).toHaveLength(1);
    expect(
      group.querySelectorAll("[data-pixel-effect='terminal']"),
    ).toHaveLength(3);
    expect(group).toContainElement(blink);
    expect(group).toContainElement(picture);
    expect(picture).toContainElement(source);
    expect(group.contains(background)).toBe(false);
    expect(group.contains(foreground)).toBe(false);
    for (const image of container.querySelectorAll(".pixel-hero-layer")) {
      expect(image).toHaveAttribute("width", "1942");
      expect(image).toHaveAttribute("height", "809");
      expect(image).toHaveAttribute(
        "sizes",
        "(max-width: 767px) 178vw, 100vw",
      );
    }
    expect(container.querySelectorAll(".pixel-particles")).toHaveLength(0);
    expect(container.querySelectorAll(".pixel-status-light")).toHaveLength(0);
  });

  it("limita o deslocamento por scroll com uma mola", () => {
    const { container } = render(<PixelHeroScene ariaLabel="Cena" />);
    const root = container.querySelector(".pixel-hero-scene");
    const motionGroup = container.querySelector("[data-hero-motion-group]");

    if (!root || !motionGroup) {
      throw new Error("A cena ou seu grupo animado não foi renderizado.");
    }

    expect(motionCapture.input).toEqual([0, 1]);
    expect(motionCapture.output).toEqual([0, 12]);
    expect(motionCapture.spring).toEqual({
      value: "bounded-y",
      config: { stiffness: 80, damping: 24, mass: 0.8 },
    });
    expect(motionCapture.scroll).toEqual(
      expect.objectContaining({ offset: ["start start", "end start"] }),
    );
    expect(
      (motionCapture.scroll as { target: React.RefObject<HTMLDivElement> }).target
        .current,
    ).toBe(root);
    expect(container.firstElementChild).toHaveAttribute("data-motion", "active");
    expect(motionGroup).toHaveAttribute("data-motion-y", "spring-y");
  });

  it("desativa o movimento quando reduced motion está ativo", () => {
    reducedMotion.value = true;
    const { container } = render(<PixelHeroScene ariaLabel="Cena" />);

    expect(container.firstElementChild).toHaveAttribute("data-motion", "static");
    expect(
      container.querySelector("[data-hero-motion-group]"),
    ).toHaveAttribute("data-motion-y", "0");
  });

  it("mantém o contrato ativo no SSR mesmo com preferência reduced", () => {
    reducedMotion.value = true;

    const markup = renderToString(<PixelHeroScene ariaLabel="Cena" />);

    expect(markup).toContain('data-motion="active"');
    expect(markup).toContain('data-motion-y="spring-y"');
  });
});
