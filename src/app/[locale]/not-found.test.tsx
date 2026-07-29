import { render, screen } from "@testing-library/react";
import { useParams } from "next/navigation";
import { describe, expect, it, vi } from "vitest";

describe("LocaleNotFound", () => {
  it("renders English copy and preserves the safe locale in the home link", async () => {
    vi.mocked(useParams).mockReturnValue({ locale: "en" });
    const { default: LocaleNotFound } = await import("./not-found");

    render(<LocaleNotFound />);

    expect(
      screen.getByRole("heading", { name: "Page not found" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/en",
    );
  });
});
