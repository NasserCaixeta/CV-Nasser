"use client";

import { motion } from "framer-motion";
import { useLayoutEffect, useState, type ReactNode } from "react";

interface AnimatedElementProps {
  children: ReactNode;
  className?: string;
}

const variants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0 },
};

const keepRevealOnMainThread = () => undefined;

export function AnimatedElement({
  children,
  className,
}: AnimatedElementProps) {
  const [motionReady, setMotionReady] = useState(false);
  const [motionEntered, setMotionEntered] = useState(false);

  useLayoutEffect(() => {
    // The SSR visibility fallback must be removed before the browser paints.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMotionReady(true);
  }, []);

  return (
    <motion.div
      className={className}
      data-section-reveal
      data-motion-ready={motionReady ? "true" : "false"}
      data-motion-entered={motionEntered ? "true" : "false"}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      onUpdate={keepRevealOnMainThread}
      onViewportEnter={() => setMotionEntered(true)}
      viewport={{
        once: true,
        amount: "some",
        margin: "0px 0px -15% 0px",
      }}
      transition={{
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1] as const,
      }}
    >
      {children}
    </motion.div>
  );
}
