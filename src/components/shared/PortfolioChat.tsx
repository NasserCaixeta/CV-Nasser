"use client";

import {
  FormEvent,
  KeyboardEvent,
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { publishPortfolioChatState } from "@/lib/portfolioChatState";
import type { Locale } from "@/i18n/config";

const MAX_MESSAGE_LENGTH = 500;
const CLIENT_REQUEST_TIMEOUT_MS = 15_000;
const CHAT_PANEL_ID = "portfolio-chat-panel";

function pixelStepEase(progress: number) {
  if (progress <= 0) {
    return 0;
  }

  if (progress >= 1) {
    return 1;
  }

  return Math.floor(progress * 3) / 3;
}

type ChatRole = "assistant" | "user";

interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
}

interface PortfolioChatProps {
  locale: Locale;
}

const copy = {
  pt: {
    title: "Assistente do portfolio",
    subtitle: "Pergunte sobre Nasser",
    initial:
      "Olá! Sou o assistente do portfólio do Nasser. Pode me perguntar sobre experiências, projetos ou tecnologias.",
    placeholder: "Digite sua pergunta...",
    open: "Abrir chat do portfolio",
    close: "Fechar chat",
    send: "Enviar mensagem",
    loading: "Respondendo...",
    ready: "Pronto",
    tooLong: "Sua mensagem está muito longa. Use até 500 caracteres.",
    genericError: "Não consegui responder agora. Tente novamente em instantes.",
  },
  en: {
    title: "Portfolio assistant",
    subtitle: "Ask about Nasser",
    initial:
      "Hi! I am Nasser's portfolio assistant. Ask me about experience, projects, or technologies.",
    placeholder: "Type your question...",
    open: "Open portfolio chat",
    close: "Close chat",
    send: "Send message",
    loading: "Replying...",
    ready: "Ready",
    tooLong: "Your message is too long. Use up to 500 characters.",
    genericError: "I could not reply right now. Please try again soon.",
  },
} as const;

export function PortfolioChat({ locale }: PortfolioChatProps) {
  const labels = copy[locale];
  const reducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: "assistant-initial", role: "assistant", content: labels.initial },
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const messagesEndRef = useRef<HTMLSpanElement>(null);
  const messageCounter = useRef(0);
  const previousLocaleRef = useRef(locale);
  const requestControllerRef = useRef<AbortController | null>(null);
  const requestTimeoutRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);

  const remainingCharacters = useMemo(
    () => MAX_MESSAGE_LENGTH - input.length,
    [input.length],
  );

  function createMessage(role: ChatRole, content: string): ChatMessage {
    messageCounter.current += 1;
    return {
      id: `${role}-${messageCounter.current}`,
      role,
      content,
    };
  }

  const clearRequestTimeout = useCallback(() => {
    if (requestTimeoutRef.current !== null) {
      window.clearTimeout(requestTimeoutRef.current);
      requestTimeoutRef.current = null;
    }
  }, []);

  const cancelActiveRequest = useCallback(() => {
    requestControllerRef.current?.abort();
    requestControllerRef.current = null;
    clearRequestTimeout();
  }, [clearRequestTimeout]);

  const scheduleFocus = useCallback(
    (target: RefObject<HTMLElement | null>) => {
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      focusTimerRef.current = window.setTimeout(() => {
        target.current?.focus();
        focusTimerRef.current = null;
      }, 0);
    },
    [],
  );

  function openChat() {
    setIsOpen(true);
  }

  const closeChat = useCallback(() => {
    cancelActiveRequest();
    setIsLoading(false);
    setIsOpen(false);
    scheduleFocus(triggerRef);
  }, [cancelActiveRequest, scheduleFocus]);

  useEffect(() => {
    publishPortfolioChatState(isOpen);

    if (isOpen) {
      scheduleFocus(inputRef);
    }
  }, [isOpen, scheduleFocus]);

  useEffect(() => {
    if (previousLocaleRef.current === locale) {
      return;
    }

    previousLocaleRef.current = locale;
    cancelActiveRequest();
    setMessages([
      { id: "assistant-initial", role: "assistant", content: labels.initial },
    ]);
    setInput("");
    setError("");
    setIsLoading(false);
    messageCounter.current = 0;

    if (isOpen) {
      scheduleFocus(inputRef);
    }
  }, [cancelActiveRequest, isOpen, labels.initial, locale, scheduleFocus]);

  useEffect(
    () => () => {
      cancelActiveRequest();
      if (focusTimerRef.current !== null) {
        window.clearTimeout(focusTimerRef.current);
      }
      publishPortfolioChatState(false);
    },
    [cancelActiveRequest],
  );

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView?.({
      behavior: reducedMotion ? "auto" : "smooth",
      block: "nearest",
    });
  }, [isLoading, messages, reducedMotion]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function closeOnEscape(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        closeChat();
      }
    }

    document.addEventListener("keydown", closeOnEscape);
    return () => document.removeEventListener("keydown", closeOnEscape);
  }, [closeChat, isOpen]);

  async function handleSubmit(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();

    const message = input.trim();

    if (!message || isLoading) {
      return;
    }

    if (message.length > MAX_MESSAGE_LENGTH) {
      setError(labels.tooLong);
      return;
    }

    setError("");
    setInput("");
    setIsLoading(true);
    setMessages((current) => [...current, createMessage("user", message)]);

    const controller = new AbortController();
    let didTimeout = false;
    requestControllerRef.current = controller;
    requestTimeoutRef.current = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, CLIENT_REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message, locale }),
        signal: controller.signal,
      });
      let data: unknown;

      try {
        data = await response.json();
      } catch {
        throw new Error(labels.genericError);
      }

      if (!response.ok) {
        const apiError =
          typeof data === "object" &&
          data !== null &&
          "error" in data &&
          typeof data.error === "string"
            ? data.error
            : labels.genericError;
        throw new Error(apiError);
      }

      const reply =
        typeof data === "object" &&
        data !== null &&
        "reply" in data &&
        typeof data.reply === "string"
          ? data.reply.trim()
          : "";

      if (!reply) {
        throw new Error(labels.genericError);
      }

      if (requestControllerRef.current !== controller) {
        return;
      }

      setMessages((current) => [
        ...current,
        createMessage("assistant", reply),
      ]);
    } catch (requestError) {
      if (requestControllerRef.current !== controller) {
        return;
      }

      const isAbortError =
        typeof requestError === "object" &&
        requestError !== null &&
        "name" in requestError &&
        requestError.name === "AbortError";

      if (isAbortError && !didTimeout) {
        return;
      }

      const errorMessage = didTimeout
        ? labels.genericError
        : requestError instanceof Error
          ? requestError.message
          : labels.genericError;

      setError(errorMessage);
    } finally {
      if (requestControllerRef.current === controller) {
        requestControllerRef.current = null;
        clearRequestTimeout();
        setIsLoading(false);
        scheduleFocus(inputRef);
      }
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void handleSubmit();
    }
  }

  const panelMotion = reducedMotion
    ? {
        initial: false as const,
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 0 },
        transition: { duration: 0 },
      }
    : {
        initial: { opacity: 0, y: 16 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: 16 },
        transition: { duration: 0.16, ease: pixelStepEase },
      };

  return (
    <div className="fixed bottom-5 right-5 z-50 sm:bottom-6 sm:right-6">
      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.section
            key="chat-panel"
            id={CHAT_PANEL_ID}
            role="region"
            aria-label={labels.title}
            className="pixel-border pixel-shadow flex h-[min(35rem,calc(100dvh-2.5rem))] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden bg-background text-foreground"
            {...panelMotion}
          >
            <header className="flex min-h-16 items-center justify-between border-b-2 border-foreground bg-night px-3 py-2 text-white">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-11 w-11 shrink-0 items-center justify-center border-2 border-sky-200 bg-accent shadow-[3px_3px_0_#38a6dd]">
                  <Bot className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 className="truncate font-display text-sm font-semibold">
                    {labels.title}
                  </h2>
                  <p className="flex items-center gap-1.5 font-body text-xs text-sky-100">
                    <span
                      className="h-2 w-2 bg-emerald-300"
                      aria-hidden="true"
                    />
                    {isLoading ? labels.loading : labels.ready} · {labels.subtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={closeChat}
                className="focus-pixel flex min-h-11 min-w-11 items-center justify-center border-2 border-sky-200 bg-night text-white transition-colors duration-150 hover:bg-accent"
                aria-label={labels.close}
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </header>

            <div
              className="flex-1 space-y-3 overflow-y-auto px-3 py-4 sm:px-4"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={cn(
                    "flex",
                    message.role === "user" ? "justify-end" : "justify-start",
                  )}
                >
                  <p
                    className={cn(
                      "max-w-[88%] border-2 px-3 py-2 font-body text-sm leading-relaxed shadow-[3px_3px_0_#c8daee]",
                      message.role === "user"
                        ? "border-night bg-accent text-white"
                        : "border-border bg-card text-foreground",
                    )}
                  >
                    {message.content}
                  </p>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <p
                    className="inline-flex items-center gap-2 border-2 border-border bg-card px-3 py-2 font-body text-sm text-muted shadow-[3px_3px_0_#c8daee]"
                  >
                    <Loader2
                      className={cn("h-4 w-4", !reducedMotion && "animate-spin")}
                      aria-hidden="true"
                    />
                    {labels.loading}
                  </p>
                </div>
              )}
              <span ref={messagesEndRef} aria-hidden="true" />
            </div>

            <form onSubmit={handleSubmit} className="border-t-2 border-foreground p-3">
              {error && (
                <p className="mb-2 font-body text-xs font-semibold text-red-700" role="alert">
                  {error}
                </p>
              )}
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  value={input}
                  onChange={(event) => {
                    const nextValue = event.target.value;
                    setInput(nextValue);
                    setError(
                      nextValue.length > MAX_MESSAGE_LENGTH ? labels.tooLong : "",
                    );
                  }}
                  onKeyDown={handleKeyDown}
                  maxLength={MAX_MESSAGE_LENGTH + 1}
                  aria-label={labels.placeholder}
                  aria-invalid={remainingCharacters < 0}
                  placeholder={labels.placeholder}
                  className="focus-pixel min-h-11 min-w-0 flex-1 border-2 border-foreground bg-card px-3 py-2 font-body text-sm text-foreground outline-none placeholder:text-muted"
                />
                <button
                  type="submit"
                  disabled={!input.trim() || isLoading || remainingCharacters < 0}
                  className="focus-pixel flex min-h-11 min-w-11 shrink-0 items-center justify-center border-2 border-night bg-accent text-white shadow-[3px_3px_0_#081a3c] transition-colors duration-150 hover:bg-accent-hover disabled:pointer-events-none disabled:opacity-50"
                  aria-label={labels.send}
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
      <button
        ref={triggerRef}
        type="button"
        onClick={openChat}
        className={cn(
          "focus-pixel h-14 w-14 items-center justify-center border-2 border-night bg-accent text-white shadow-[4px_4px_0_#081a3c] transition-[transform,background-color,box-shadow] duration-150 [transition-timing-function:steps(2,end)] hover:-translate-y-0.5 hover:bg-accent-hover hover:shadow-[5px_5px_0_#081a3c] active:translate-x-0.5 active:translate-y-0.5 active:shadow-[1px_1px_0_#081a3c]",
          isOpen ? "hidden" : "flex",
        )}
        aria-label={labels.open}
        aria-controls={CHAT_PANEL_ID}
        aria-expanded={isOpen}
        aria-hidden={isOpen}
        tabIndex={isOpen ? -1 : 0}
      >
        <MessageCircle className="h-6 w-6" aria-hidden="true" />
      </button>
    </div>
  );
}
