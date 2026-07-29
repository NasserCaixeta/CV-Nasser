import { render, screen } from "@testing-library/react";
import { usePathname } from "next/navigation";
import { beforeEach, describe, expect, it, vi } from "vitest";

describe("RootNotFound", () => {
  beforeEach(() => {
    vi.mocked(usePathname).mockReset();
  });

  it("uses English for unknown paths under the English locale", async () => {
    vi.mocked(usePathname).mockReturnValue("/en/unknown");
    const { default: RootNotFound } = await import("./not-found");

    render(<RootNotFound />);

    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/en",
    );
  });

  it("falls back to Portuguese for an unsupported locale", async () => {
    vi.mocked(usePathname).mockReturnValue("/fr");
    const { default: RootNotFound } = await import("./not-found");

    render(<RootNotFound />);

    expect(
      screen.getByRole("heading", { name: "Página não encontrada" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Voltar ao início" }),
    ).toHaveAttribute("href", "/pt");
  });
});
