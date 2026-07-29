import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getDictionary } from "@/i18n/getDictionary";
import { SocialStrip } from "./SocialStrip";

describe("SocialStrip", () => {
  it("uses the Portuguese dictionary destinations for its prominent social links", () => {
    const dictionary = getDictionary("pt");

    render(<SocialStrip dictionary={dictionary} />);

    expect(screen.getByRole("link", { name: /github/i })).toHaveAttribute(
      "href",
      dictionary.personal.github,
    );
    expect(screen.getByRole("link", { name: /linkedin/i })).toHaveAttribute(
      "href",
      dictionary.personal.linkedin,
    );

    for (const item of [dictionary.social.github, dictionary.social.linkedin]) {
      expect(screen.getByText(item.title)).toBeInTheDocument();
      expect(screen.getByText(item.description)).toBeInTheDocument();
    }

    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  });

  it("reserves mobile space beside fixed corner controls", () => {
    const dictionary = getDictionary("pt");

    render(<SocialStrip dictionary={dictionary} />);

    for (const link of screen.getAllByRole("link")) {
      expect(link).toHaveClass("pl-6", "pr-24", "md:px-10");
    }
    expect(
      document.querySelectorAll("[data-overlay-safe-content]"),
    ).toHaveLength(2);
    expect(document.querySelectorAll("[data-social-motion-link]")).toHaveLength(
      2,
    );
    expect(document.querySelectorAll("[data-social-motion-icon]")).toHaveLength(
      2,
    );
  });
});
