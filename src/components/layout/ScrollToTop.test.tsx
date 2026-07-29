import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ScrollToTop } from "./ScrollToTop";

const { useScrollPositionMock } = vi.hoisted(() => ({
  useScrollPositionMock: vi.fn(),
}));

vi.mock("@/hooks/useScrollPosition", () => ({
  useScrollPosition: useScrollPositionMock,
}));

describe("ScrollToTop", () => {
  beforeEach(() => {
    useScrollPositionMock.mockReset();
    delete document.documentElement.dataset.portfolioChatOpen;
  });

  it("stays unfocusable and non-interactive before the page is scrolled", () => {
    useScrollPositionMock.mockReturnValue({ isScrolled: false });
    render(<ScrollToTop ariaLabel="Back to top" />);

    const button = screen.getByRole("button", { hidden: true });
    expect(button).toHaveAttribute("aria-hidden", "true");
    expect(button).toHaveAttribute("tabindex", "-1");
    expect(button).toHaveClass("pointer-events-none");
  });

  it("sits above the chat trigger and scrolls to the top", () => {
    useScrollPositionMock.mockReturnValue({ isScrolled: true });
    const scrollTo = vi.fn();
    window.scrollTo = scrollTo;
    render(<ScrollToTop ariaLabel="Back to top" />);

    const button = screen.getByRole("button", { name: "Back to top" });
    expect(button).toHaveClass("bottom-24", "right-5", "min-h-11", "min-w-11");

    fireEvent.click(button);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: "smooth" });
  });

  it("becomes unfocusable while the portfolio chat is open", () => {
    useScrollPositionMock.mockReturnValue({ isScrolled: true });
    render(<ScrollToTop ariaLabel="Back to top" />);

    const button = screen.getByRole("button", { name: "Back to top" });
    fireEvent(
      window,
      new CustomEvent("portfolio-chat-state", { detail: { open: true } }),
    );

    expect(button).toHaveAttribute("aria-hidden", "true");
    expect(button).toHaveAttribute("tabindex", "-1");
    expect(button).toHaveClass("pointer-events-none");
  });

  it("reads the current chat state when mounted after the chat opens", () => {
    document.documentElement.dataset.portfolioChatOpen = "true";
    useScrollPositionMock.mockReturnValue({ isScrolled: true });

    render(<ScrollToTop ariaLabel="Back to top" />);

    const button = screen.getByRole("button", { hidden: true });
    expect(button).toHaveAttribute("aria-hidden", "true");
    expect(button).toHaveAttribute("tabindex", "-1");
  });
});
