import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { PixelPlaceholder } from "./PixelPlaceholder";

describe("PixelPlaceholder", () => {
  it("exposes the project image label as an accessible image", () => {
    render(<PixelPlaceholder label="Imagem de Nota Técnica" />);

    expect(
      screen.getByRole("img", { name: "Imagem de Nota Técnica" }),
    ).toBeInTheDocument();
  });
});
