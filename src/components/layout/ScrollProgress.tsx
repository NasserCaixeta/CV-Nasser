"use client";

import { useEffect, useRef } from "react";
import { getScrollFraction } from "@/lib/scroll";

export function ScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (ref.current) ref.current.style.transform = `scaleX(${getScrollFraction()})`;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return <div ref={ref} className="scroll-bar" aria-hidden="true" />;
}
