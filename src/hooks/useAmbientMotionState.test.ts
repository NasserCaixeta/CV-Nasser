import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createRef } from "react";
import { useAmbientMotionState } from "./useAmbientMotionState";

const observers: Array<{
  callback: IntersectionObserverCallback;
  observe: ReturnType<typeof vi.fn>;
  disconnect: ReturnType<typeof vi.fn>;
}> = [];

class IntersectionObserverMock {
  callback: IntersectionObserverCallback;
  observe = vi.fn();
  disconnect = vi.fn();
  root = null;
  rootMargin = "0px";
  thresholds = [0];

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    observers.push(this);
  }

  takeRecords() {
    return [];
  }

  unobserve() {}
}

describe("useAmbientMotionState", () => {
  afterEach(() => {
    observers.length = 0;
    vi.unstubAllGlobals();
  });

  it("runs only while the target and document are visible", () => {
    vi.stubGlobal("IntersectionObserver", IntersectionObserverMock);
    const target = document.createElement("div");
    const ref = createRef<HTMLDivElement>();
    ref.current = target;
    const { result } = renderHook(() =>
      useAmbientMotionState(ref, false),
    );

    expect(result.current).toBe("paused");
    expect(observers[0].observe).toHaveBeenCalledWith(target);

    act(() => {
      observers[0].callback(
        [{ isIntersecting: true } as IntersectionObserverEntry],
        observers[0] as unknown as IntersectionObserver,
      );
    });
    expect(result.current).toBe("running");

    act(() => {
      observers[0].callback(
        [{ isIntersecting: false } as IntersectionObserverEntry],
        observers[0] as unknown as IntersectionObserver,
      );
    });
    expect(result.current).toBe("paused");
  });

  it("uses a static first frame for reduced motion", () => {
    vi.stubGlobal("IntersectionObserver", IntersectionObserverMock);
    const ref = createRef<HTMLDivElement>();
    ref.current = document.createElement("div");
    const { result } = renderHook(() =>
      useAmbientMotionState(ref, true),
    );

    expect(result.current).toBe("static");
  });
});
