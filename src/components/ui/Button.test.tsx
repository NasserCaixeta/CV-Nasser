import { createRef } from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { Button } from "./Button";

describe("Button", () => {
  it("slots its styles and props into a single child when asChild is true", () => {
    render(
      <Button asChild data-track="portfolio">
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/work" className="custom-link">
          Work
        </a>
      </Button>
    );

    const link = screen.getByRole("link", { name: "Work" });
    expect(link).toHaveAttribute("href", "/work");
    expect(link).toHaveAttribute("data-track", "portfolio");
    expect(link).toHaveClass("pixel-button", "custom-link");
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
  });

  it("preserves native button attributes and its forwarded ref", () => {
    const ref = createRef<HTMLButtonElement>();

    render(
      <Button ref={ref} disabled type="submit">
        Send
      </Button>
    );

    expect(screen.getByRole("button", { name: "Send" })).toBeDisabled();
    expect(ref.current).toBe(screen.getByRole("button", { name: "Send" }));
    expect(ref.current).toHaveAttribute("type", "submit");
  });
});
