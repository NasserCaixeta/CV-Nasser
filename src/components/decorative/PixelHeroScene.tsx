"use client";

import Image from "next/image";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { PixelAmbientEffects } from "./PixelAmbientEffects";
import { PixelCloudLayer } from "./PixelCloudLayer";
import { useAmbientMotionState } from "@/hooks/useAmbientMotionState";

interface PixelHeroSceneProps {
  ariaLabel: string;
}

const imageSizes = "(max-width: 767px) 178vw, 100vw";

export function PixelHeroScene({ ariaLabel }: PixelHeroSceneProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [clientReady, setClientReady] = useState(false);
  const shouldReduceMotion = clientReady && Boolean(reducedMotion);
  const ambientMotionState = useAmbientMotionState(
    sceneRef,
    shouldReduceMotion,
  );

  useEffect(() => {
    // Keep the server and first client render identical before applying media state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setClientReady(true);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sceneRef,
    offset: ["start start", "end start"],
  });
  const boundedY = useTransform(scrollYProgress, [0, 1], [0, 12]);
  const springY = useSpring(boundedY, {
    stiffness: 80,
    damping: 24,
    mass: 0.8,
  });
  const motionState = shouldReduceMotion ? "static" : "active";

  return (
    <div
      ref={sceneRef}
      className="pixel-hero-scene"
      role="img"
      aria-label={ariaLabel}
      data-motion={motionState}
      data-ambient-motion={ambientMotionState}
    >
      <Image
        src="/images/pixel/hero/background-tall-desktop-v3.webp"
        alt=""
        width={1942}
        height={2134}
        sizes="100vw"
        priority
        className="pixel-hero-tall-background"
      />
      <div
        className="pixel-hero-mobile-background-canvas"
        aria-hidden="true"
      >
        <Image
          src="/images/pixel/hero/background-clean.webp"
          alt=""
          width={1942}
          height={809}
          sizes={imageSizes}
          priority
          className="pixel-hero-layer pixel-layer-background"
        />
      </div>

      <PixelCloudLayer motionState={ambientMotionState} />

      <div className="pixel-hero-canvas" aria-hidden="true">
        <PixelAmbientEffects
          scope="background"
          motionState={ambientMotionState}
        />

        <motion.div
          className="pixel-hero-center-group absolute inset-0"
          data-hero-motion-group
          style={{ y: shouldReduceMotion ? 0 : springY }}
        >
          <Image
            src="/images/pixel/hero/center-island-v2.webp"
            alt=""
            width={1942}
            height={809}
            sizes={imageSizes}
            priority
            className="pixel-hero-layer pixel-layer-island"
          />
          <Image
            src="/images/pixel/hero/character-desk-v2.webp"
            alt=""
            width={1942}
            height={809}
            sizes={imageSizes}
            priority
            className="pixel-hero-layer pixel-layer-character"
          />
          <picture className="pixel-hero-panel-picture">
            <source
              media="(max-width: 767px)"
              srcSet="/images/pixel/hero/panels-mobile-v2.webp"
            />
            <Image
              src="/images/pixel/hero/panels-desktop-base-v3.webp"
              alt=""
              width={1942}
              height={809}
              sizes={imageSizes}
              loading="eager"
              unoptimized
              className="pixel-hero-layer pixel-layer-panels"
            />
          </picture>
          <div
            className="pixel-hero-left-panel-group"
            data-ambient-motion={ambientMotionState}
          >
            <Image
              src="/images/pixel/hero/panels-desktop-left-v3.webp"
              alt=""
              width={211}
              height={294}
              sizes="(max-width: 767px) 0px, 11vw"
              loading="eager"
              unoptimized
              className="pixel-hero-left-panels"
            />
            <span
              className="pixel-ambient-effect pixel-effect-terminal pixel-effect-terminal-api"
              data-pixel-effect="terminal"
            />
          </div>
          <PixelAmbientEffects
            scope="center"
            motionState={ambientMotionState}
          />
        </motion.div>

        <Image
          src="/images/pixel/hero/foreground.webp"
          alt=""
          width={1942}
          height={809}
          sizes={imageSizes}
          priority
          className="pixel-hero-layer pixel-layer-foreground"
        />
      </div>
    </div>
  );
}
