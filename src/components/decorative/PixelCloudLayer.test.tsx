import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PixelCloudLayer } from "./PixelCloudLayer";

describe("PixelCloudLayer", () => {
  it("renders exactly two decorative raster clouds", () => {
    const { container } = render(
      <PixelCloudLayer motionState="running" />,
    );

    const layer = container.firstElementChild;
    const clouds = container.querySelectorAll("[data-pixel-cloud]");

    expect(layer).toHaveClass("pixel-cloud-layer");
    expect(layer).toHaveAttribute("aria-hidden", "true");
    expect(layer).toHaveAttribute("data-ambient-motion", "running");
    expect(clouds).toHaveLength(2);
    expect(clouds[0]).toHaveAttribute(
      "src",
      "/images/pixel/motion/cloud-wide.webp",
    );
    expect(clouds[0]).toHaveClass("pixel-cloud", "pixel-cloud-wide");
    expect(clouds[1]).toHaveAttribute(
      "src",
      "/images/pixel/motion/cloud-small.webp",
    );
    expect(clouds[1]).toHaveClass("pixel-cloud", "pixel-cloud-small");
  });

  it("forwards paused and static ambient states", () => {
    const { container, rerender } = render(
      <PixelCloudLayer motionState="paused" />,
    );

    expect(container.firstElementChild).toHaveAttribute(
      "data-ambient-motion",
      "paused",
    );

    rerender(<PixelCloudLayer motionState="static" />);

    expect(container.firstElementChild).toHaveAttribute(
      "data-ambient-motion",
      "static",
    );
  });
});
