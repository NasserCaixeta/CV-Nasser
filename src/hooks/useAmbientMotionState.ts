"use client";

import { useEffect, useState, type RefObject } from "react";

export type AmbientMotionState = "running" | "paused" | "static";

export function useAmbientMotionState(
  targetRef: RefObject<Element | null>,
  shouldReduceMotion: boolean,
): AmbientMotionState {
  const [clientReady, setClientReady] = useState(false);
  const [isIntersecting, setIsIntersecting] = useState(false);
  const [documentVisible, setDocumentVisible] = useState(true);

  useEffect(() => {
    // Keep server and first client markup identical.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClientReady(true);
    setDocumentVisible(document.visibilityState !== "hidden");

    const target = targetRef.current;
    const handleVisibility = () => {
      setDocumentVisible(document.visibilityState !== "hidden");
    };

    document.addEventListener("visibilitychange", handleVisibility);

    if (!target || typeof IntersectionObserver === "undefined") {
      setIsIntersecting(true);

      return () => {
        document.removeEventListener("visibilitychange", handleVisibility);
      };
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsIntersecting(entry.isIntersecting);
      },
      { threshold: 0.01 },
    );
    observer.observe(target);

    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [targetRef]);

  if (!clientReady) {
    return "paused";
  }

  if (shouldReduceMotion) {
    return "static";
  }

  return isIntersecting && documentVisible ? "running" : "paused";
}
