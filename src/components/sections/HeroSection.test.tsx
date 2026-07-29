import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { pt } from "@/i18n/dictionaries/pt";
import { HeroSection } from "./HeroSection";

describe("HeroSection", () => {
  it("apresenta a introdução e os caminhos principais do portfólio", () => {
    render(<HeroSection dictionary={pt} />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: new RegExp(pt.personal.name, "i"),
      }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: pt.hero.projectsButton }),
    ).toHaveAttribute("href", "#projects");
    expect(
      screen.getByRole("link", { name: pt.hero.contactButton }),
    ).toHaveAttribute("href", "#contact");
    expect(
      screen.getByLabelText(pt.hero.sceneAriaLabel),
    ).toBeInTheDocument();
    expect(document.querySelector(".pixel-scroll-hint-icon")).toBeTruthy();
    expect(document.querySelector(".pixel-hero-copy-arrival")).toBeTruthy();
    expect(
      screen.getByRole("link", { name: pt.hero.projectsButton }),
    ).toHaveClass("pixel-hero-cta", "pixel-hero-cta-primary");
    expect(
      screen.getByRole("link", { name: pt.hero.contactButton }),
    ).toHaveClass("pixel-hero-cta", "pixel-hero-cta-secondary");
  });

  it("usa texto azul-marinho menor sem véu de contraste", () => {
    const { container } = render(<HeroSection dictionary={pt} />);
    const title = screen.getByRole("heading", {
      level: 1,
      name: pt.personal.name,
    });
    const eyebrow = screen.getByText(pt.hero.eyebrow);
    const hero = container.querySelector(".pixel-hero");
    const copy = container.querySelector(".pixel-hero-copy");

    expect(hero).toHaveClass("bg-[#5fbaff]");
    expect(eyebrow).toHaveClass("text-foreground");
    expect(title).toHaveClass(
      "text-foreground",
      "text-[clamp(2.25rem,4vw,3.5rem)]",
    );
    expect(copy).not.toHaveClass("text-white");
    expect(hero?.querySelector("[class*='bg-gradient']")).not.toBeInTheDocument();
  });

  it("mantém a cena raster em camadas completas sem efeitos artificiais", () => {
    const { container } = render(<HeroSection dictionary={pt} />);
    const layers = Array.from(
      container.querySelectorAll<HTMLImageElement>(".pixel-hero-layer"),
    );

    expect(layers.map((layer) => layer.getAttribute("src"))).toEqual([
      "/images/pixel/hero/background-clean.webp",
      "/images/pixel/hero/center-island-v2.webp",
      "/images/pixel/hero/character-desk-v2.webp",
      "/images/pixel/hero/panels-desktop-base-v3.webp",
      "/images/pixel/hero/foreground.webp",
    ]);
    expect(container.querySelector("source")).toHaveAttribute(
      "srcset",
      "/images/pixel/hero/panels-mobile-v2.webp",
    );
    expect(container.querySelectorAll(".pixel-particles")).toHaveLength(0);
    expect(
      container.querySelector("[class*='linear-gradient']"),
    ).not.toBeInTheDocument();
  });
});
