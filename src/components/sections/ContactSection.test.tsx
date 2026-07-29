import { render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { en } from "@/i18n/dictionaries/en";
import { ContactSection } from "./ContactSection";

vi.mock("@/components/ui/AnimatedElement", () => ({
  AnimatedElement: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

describe("ContactSection", () => {
  it("presents the localized invitation and email contact", () => {
    const { container } = render(<ContactSection dictionary={en} />);

    expect(
      screen.getByRole("heading", { level: 2, name: en.contact.title }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: en.personal.email }),
    ).toHaveAttribute("href", `mailto:${en.personal.email}`);
    expect(
      container.querySelectorAll("[data-section-reveal-group]"),
    ).toHaveLength(1);
  });

  it("builds the night scene from the official asset and deterministic lights", () => {
    const { container } = render(<ContactSection dictionary={en} />);

    expect(container.querySelector('img[alt=""]')).toHaveAttribute(
      "src",
      "/images/pixel/cta-city-clean-v2.webp",
    );
    expect(container.querySelectorAll(".pixel-cta-light")).toHaveLength(8);
    expect(container.querySelector("[data-contact-raster-lights]")).toBeTruthy();
    expect(screen.getByRole("link", { name: en.personal.email })).toHaveClass(
      "pixel-contact-email",
    );
  });
});
