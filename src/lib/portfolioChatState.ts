export const PORTFOLIO_CHAT_STATE_EVENT = "portfolio-chat-state";

export function publishPortfolioChatState(open: boolean) {
  if (typeof document !== "undefined") {
    document.documentElement.dataset.portfolioChatOpen = String(open);
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(
      new CustomEvent(PORTFOLIO_CHAT_STATE_EVENT, { detail: { open } }),
    );
  }
}

export function getPortfolioChatState() {
  return (
    typeof document !== "undefined" &&
    document.documentElement.dataset.portfolioChatOpen === "true"
  );
}
