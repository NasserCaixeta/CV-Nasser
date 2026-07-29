import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vitest";
import { LanguageSwitcher } from "./LanguageSwitcher";

describe("LanguageSwitcher", () => {
  it("preserves a deep route and exposes localized navigation semantics", () => {
    vi.mocked(usePathname).mockReturnValue("/en/projects/foo");

    render(<LanguageSwitcher locale="en" />);

    expect(
      screen.getByRole("group", { name: "Language selector" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "PT" })).toHaveAttribute(
      "href",
      "/pt/projects/foo",
    );
    expect(screen.getByRole("link", { name: "EN" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
