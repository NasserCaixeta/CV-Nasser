"use client";

import { FormEvent, KeyboardEvent, useMemo, useRef, useState } from "react";
import { Bot, Loader2, MessageCircle, Send, X } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";

const MAX_MESSAGE_LENGTH = 500;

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
      "Ola! Sou o assistente do portfolio do Nasser. Pode me perguntar sobre experiencias, projetos ou tecnologias.",
    placeholder: "Digite sua pergunta...",
    open: "Abrir chat do portfolio",
    close: "Fechar chat",
    send: "Enviar mensagem",
    loading: "Respondendo...",
    tooLong: "Sua mensagem esta muito longa. Use ate 500 caracteres.",
    genericError: "Nao consegui responder agora. Tente novamente em instantes.",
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
    tooLong: "Your message is too long. Use up to 500 characters.",
    genericError: "I could not reply right now. Please try again soon.",
  },
} as const;

function createMessage(role: ChatRole, content: string): ChatMessage {
  return {
    id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    role,
    content,
  };
}

export function PortfolioChat({ locale }: PortfolioChatProps) {
  const labels = copy[locale];
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createMessage("assistant", labels.initial),
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const remainingCharacters = useMemo(
    () => MAX_MESSAGE_LENGTH - input.length,
    [input.length]
  );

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

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ message, locale }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error || labels.genericError);
      }

      setMessages((current) => [
        ...current,
        createMessage("assistant", data.reply || labels.genericError),
      ]);
    } catch (requestError) {
      const errorMessage =
        requestError instanceof Error ? requestError.message : labels.genericError;

      setError(errorMessage);
      setMessages((current) => [...current, createMessage("assistant", errorMessage)]);
    } finally {
      setIsLoading(false);
      window.setTimeout(() => inputRef.current?.focus(), 0);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") {
      event.preventDefault();
      void handleSubmit();
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50 sm:bottom-6 sm:right-6">
      {isOpen ? (
        <section
          className="flex h-[min(560px,calc(100vh-2.5rem))] w-[calc(100vw-2.5rem)] max-w-sm flex-col overflow-hidden rounded-md border border-white/10 bg-[rgba(8,6,16,.85)] shadow-[0_30px_80px_rgba(0,0,0,.5)] backdrop-blur-md"
          aria-label={labels.title}
        >
          <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 items-center justify-center rounded-sm bg-pk text-bg shadow-[0_0_16px_rgba(255,47,185,.55)]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="mb-0 font-display text-sm font-semibold tracking-[.12em] text-ink uppercase">
                  {labels.title}
                </h2>
                <p className="m-0 text-xs text-dim">{labels.subtitle}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="flex h-11 w-11 items-center justify-center rounded-sm text-soft transition-colors hover:bg-white/5 hover:text-ink"
              aria-label={labels.close}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </header>

          <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
              >
                <p
                  className={cn(
                    "m-0 max-w-[85%] rounded-sm px-3 py-2 text-sm leading-relaxed",
                    message.role === "user"
                      ? "bg-cy text-bg"
                      : "border border-white/10 bg-white/[.03] text-ink",
                  )}
                >
                  {message.content}
                </p>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <p className="m-0 inline-flex items-center gap-2 rounded-sm border border-white/10 bg-white/[.03] px-3 py-2 font-mono text-xs text-soft">
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  {labels.loading}
                </p>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="border-t border-white/10 p-3">
            {error && <p className="mb-2 text-xs text-pk">{error}</p>}
            <div className="flex items-center gap-2">
              <input
                ref={inputRef}
                value={input}
                onChange={(event) => {
                  setInput(event.target.value);
                  if (error) setError("");
                }}
                onKeyDown={handleKeyDown}
                maxLength={MAX_MESSAGE_LENGTH + 1}
                placeholder={labels.placeholder}
                className="min-w-0 flex-1 rounded-sm border border-white/10 bg-bg/70 px-3 py-2 text-sm text-ink min-h-11 transition-colors placeholder:text-dim focus:border-cy focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ye"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading || remainingCharacters < 0}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-sm bg-cy text-bg transition hover:brightness-115 disabled:pointer-events-none disabled:opacity-50"
                aria-label={labels.send}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </form>
        </section>
      ) : (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-pk text-bg shadow-[0_0_24px_rgba(255,47,185,.6)] transition-transform duration-300 hover:scale-105"
          aria-label={labels.open}
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
