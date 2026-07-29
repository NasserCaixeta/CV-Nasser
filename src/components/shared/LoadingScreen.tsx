"use client";

import { useEffect, useState } from "react";

interface LoadingScreenProps {
  ariaLabel?: string;
  label?: string;
}

const PROGRESS_BLOCKS = 8;

export function LoadingScreen({
  ariaLabel = "Carregando portfólio",
  label = "Carregando",
}: LoadingScreenProps = {}) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsLoading(false), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  if (!isLoading) {
    return null;
  }

  return (
    <div
      role="status"
      aria-label={ariaLabel}
      className="pixel-loading-screen fixed inset-0 z-[60] flex items-center justify-center bg-background px-6"
    >
      <div className="pixel-border pixel-shadow w-full max-w-xs bg-card p-6 text-center">
        <span className="font-display text-5xl font-bold text-accent">NC.</span>
        <p className="mt-3 font-display text-xs uppercase tracking-widest text-foreground">
          {label}...
        </p>
        <div
          className="mt-5 grid grid-cols-8 gap-1 border-2 border-foreground bg-background p-1"
          aria-hidden="true"
        >
          {Array.from({ length: PROGRESS_BLOCKS }, (_, index) => (
            <span
              key={index}
              className="pixel-loading-block h-3 bg-accent"
              style={{ animationDelay: `${index * 110}ms` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
