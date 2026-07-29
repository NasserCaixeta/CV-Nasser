import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PixelAmbientEffects } from "./PixelAmbientEffects";

describe("PixelAmbientEffects", () => {
  it("renders only fixed background effects in the background scope", () => {
    const { container } = render(
      <PixelAmbientEffects scope="background" motionState="running" />,
    );

    expect(container.firstElementChild).toHaveAttribute(
      "data-ambient-motion",
      "running",
    );
    expect(container.querySelector("[data-pixel-effect='water']")).toBeTruthy();
    expect(
      container.querySelector("[data-pixel-effect='lighthouse']"),
    ).toBeTruthy();
    expect(container.querySelector("[data-pixel-effect='steam']")).toBeNull();
    expect(container.querySelector("[data-pixel-effect='terminal']")).toBeNull();
    expect(container.querySelector("[data-pixel-effect='blink']")).toBeNull();
  });

  it("renders grounded character effects in the center scope", () => {
    const { container } = render(
      <PixelAmbientEffects scope="center" motionState="paused" />,
    );

    expect(container.firstElementChild).toHaveAttribute(
      "data-ambient-motion",
      "paused",
    );
    expect(container.querySelector("[data-pixel-effect='steam']")).toBeTruthy();
    expect(
      container.querySelectorAll("[data-pixel-effect='terminal']"),
    ).toHaveLength(2);
    expect(container.querySelector("[data-pixel-effect='blink']")).toHaveClass(
      "pixel-effect-character-blink",
    );
    expect(container.querySelector("[data-pixel-effect='water']")).toBeNull();
  });
});
