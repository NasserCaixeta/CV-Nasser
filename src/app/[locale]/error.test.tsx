import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { usePathname } from "next/navigation";
import { describe, expect, it, vi } from "vitest";

describe("LocaleError", () => {
  it("uses the pathname locale, retries safely, and never exposes error details", async () => {
    vi.mocked(usePathname).mockReturnValue("/en/projects/private");
    const reset = vi.fn();
    const { default: LocaleError } = await import("./error");
    const user = userEvent.setup();

    render(
      <LocaleError
        error={new Error("SECRET_DATABASE_CREDENTIAL")}
        reset={reset}
      />,
    );

    expect(
      screen.getByRole("heading", { name: "Something went off track" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("SECRET_DATABASE_CREDENTIAL")).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Back to home" })).toHaveAttribute(
      "href",
      "/en",
    );

    await user.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledOnce();
  });
});
