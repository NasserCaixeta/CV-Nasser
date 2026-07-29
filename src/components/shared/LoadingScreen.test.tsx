import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoadingScreen } from "./LoadingScreen";

describe("LoadingScreen", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("is an accessible loading status and leaves after at most 1.5 seconds", () => {
    vi.useFakeTimers();
    render(<LoadingScreen />);

    expect(screen.getByRole("status")).toHaveAccessibleName(
      /carregando portfólio/i,
    );
    expect(screen.getByRole("status")).toHaveClass("pixel-loading-screen");
    expect(screen.queryAllByRole("button")).toHaveLength(0);
    expect(screen.queryAllByRole("link")).toHaveLength(0);
    expect(screen.getByText("NC.")).toBeInTheDocument();
    expect(screen.getByText("Carregando...")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1500);
    });

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
