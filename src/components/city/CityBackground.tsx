"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { LOAD_TIMEOUT_MS } from "./constants";
import { createCityScene, type CityScene } from "./scene";

type Status = "loading" | "ready" | "fallback";

interface CityBackgroundProps {
  loadingLabel: string;
}

export function CityBackground({ loadingLabel }: CityBackgroundProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [progress, setProgress] = useState({ fraction: 0, bytes: 0 });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const canvas = document.createElement("canvas");
    host.appendChild(canvas);

    let settled = false;
    let scene: CityScene | null = null;
    let timer = 0;

    // once the fallback is shown it stays: the scene is disposed and a late load is ignored
    const fail = (reason: unknown) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      console.warn("[city] showing static fallback:", reason);
      scene?.dispose();
      scene = null;
      setStatus("fallback");
    };

    timer = window.setTimeout(() => fail(new Error("city load timeout")), LOAD_TIMEOUT_MS);
    scene = createCityScene(canvas, {
      onProgress: (fraction, bytes) => setProgress({ fraction, bytes }),
      onReady: () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        setStatus("ready");
      },
      onError: fail,
    });

    return () => {
      settled = true;
      window.clearTimeout(timer);
      scene?.dispose();
      canvas.remove();
    };
  }, []);

  const percent = Math.round(progress.fraction * 100);
  const megabytes = (progress.bytes / 1048576).toFixed(1);

  return (
    <>
      <div ref={hostRef} className={cn("city-layer", status === "ready" && "is-ready")} aria-hidden="true" />
      {status === "fallback" && <div className="city-fallback" aria-hidden="true" />}
      <div className="city-shade" aria-hidden="true" />
      {status === "loading" && (
        <div className="city-loading" role="status">
          <span>
            {loadingLabel} · {percent}% ({megabytes} MB)
          </span>
          <s style={{ transform: `scaleX(${progress.fraction})` }} />
        </div>
      )}
    </>
  );
}
