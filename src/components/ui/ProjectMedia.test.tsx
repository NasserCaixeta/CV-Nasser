import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ProjectMedia } from "./ProjectMedia";

describe("ProjectMedia", () => {
  it("falls back to a localized placeholder when the image fails", () => {
    render(
      <ProjectMedia
        project={{
          title: "Nota Técnica",
          image: "/images/broken.webp",
          imageAlt: "Dashboard da Nota Técnica",
        }}
        fallbackLabel="Imagem de Nota Técnica"
        sizes="100vw"
      />,
    );

    fireEvent.error(
      screen.getByRole("img", { name: "Dashboard da Nota Técnica" }),
    );

    expect(
      screen.getByRole("img", { name: "Imagem de Nota Técnica" }),
    ).not.toHaveAttribute("src");
  });

  it("recovers immediately when the image URL changes", () => {
    const { rerender } = render(
      <ProjectMedia
        project={{ title: "Nota Técnica", image: "/images/broken.webp" }}
        sizes="100vw"
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: "Nota Técnica" }));
    rerender(
      <ProjectMedia
        project={{ title: "Nota Técnica", image: "/images/recovered.webp" }}
        sizes="100vw"
      />,
    );

    expect(screen.getByRole("img", { name: "Nota Técnica" })).toHaveAttribute(
      "src",
      "/images/recovered.webp",
    );
  });
});
