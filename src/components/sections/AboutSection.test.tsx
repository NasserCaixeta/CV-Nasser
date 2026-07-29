import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { pt } from "@/i18n/dictionaries/pt";
import { AboutSection } from "./AboutSection";

vi.mock("@/components/ui/AnimatedElement", () => ({
  AnimatedElement: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

describe("AboutSection", () => {
  it("usa a foto profissional real e apresenta a biografia", () => {
    const { container } = render(<AboutSection dictionary={pt} />);

    expect(screen.getByRole("img", { name: pt.personal.name })).toHaveAttribute(
      "src",
      "/images/Foto profissional minha.png",
    );
    expect(container.querySelector('img[src*="about-workspace"]')).toBeNull();
    expect(
      container.querySelectorAll("[data-section-reveal-group]"),
    ).toHaveLength(1);
    expect(container.querySelector("[data-about-frame]")).toBeTruthy();
    expect(container.querySelectorAll("[data-about-corner]")).toHaveLength(2);
    expect(container.querySelectorAll(".pixel-motion-badge")).toHaveLength(
      pt.personal.highlights.length,
    );

    for (const paragraph of pt.personal.bio) {
      expect(screen.getByText(paragraph)).toBeInTheDocument();
    }

    for (const highlight of pt.personal.highlights) {
      expect(screen.getByText(highlight)).toBeInTheDocument();
    }
  });

  it("destaca a headline localizada como parte da apresentação", () => {
    render(<AboutSection dictionary={pt} />);

    expect(
      screen.getByRole("heading", { level: 3, name: pt.about.headline }),
    ).toBeInTheDocument();
  });
});
