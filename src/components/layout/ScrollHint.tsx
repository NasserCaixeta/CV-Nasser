"use client";

import { useEffect, useRef } from "react";
import { getScrollFraction } from "@/lib/scroll";

export function ScrollHint({ label }: { label: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const update = () => {
      if (ref.current) ref.current.style.opacity = getScrollFraction() > 0.02 ? "0" : "0.8";
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div ref={ref} className="scroll-hint" aria-hidden="true">
      {label}
    </div>
  );
}
