"use client";

import { useScrollPosition } from "@/hooks/useScrollPosition";
import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  getPortfolioChatState,
  PORTFOLIO_CHAT_STATE_EVENT,
} from "@/lib/portfolioChatState";

interface ScrollToTopProps {
  ariaLabel: string;
}

export function ScrollToTop({ ariaLabel }: ScrollToTopProps) {
  const { isScrolled } = useScrollPosition();
  const [isChatOpen, setIsChatOpen] = useState(getPortfolioChatState);

  useEffect(() => {
    function handleChatState(event: Event) {
      const chatEvent = event as CustomEvent<{ open?: boolean }>;
      setIsChatOpen(chatEvent.detail?.open === true);
    }

    window.addEventListener(PORTFOLIO_CHAT_STATE_EVENT, handleChatState);
    return () =>
      window.removeEventListener(PORTFOLIO_CHAT_STATE_EVENT, handleChatState);
  }, []);

  const isAvailable = isScrolled && !isChatOpen;

  const scrollToTop = () => {
    const reduceMotion = window.matchMedia?.(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      className={cn(
        "focus-pixel fixed bottom-24 right-5 z-40 flex min-h-11 min-w-11 items-center justify-center rounded-none border-2 border-foreground bg-accent text-white shadow-[4px_4px_0_#081a3c] transition-[opacity,transform,background-color,box-shadow] duration-150 [transition-timing-function:steps(2,end)] hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-[5px_5px_0_#081a3c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_#081a3c] sm:right-6",
        isAvailable
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-4 opacity-0",
      )}
      aria-label={ariaLabel}
      aria-hidden={!isAvailable}
      tabIndex={isAvailable ? 0 : -1}
    >
      <ArrowUp size={20} aria-hidden="true" />
    </button>
  );
}
