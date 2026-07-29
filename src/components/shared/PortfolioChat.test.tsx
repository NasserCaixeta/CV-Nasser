import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PortfolioChat } from "./PortfolioChat";

const { motionCapture } = vi.hoisted(() => ({
  motionCapture: {
    transition: undefined as
      | { duration?: number; ease?: unknown; times?: number[] }
      | undefined,
  },
}));

vi.mock("framer-motion", async () => {
  const React = await import("react");

  return {
    AnimatePresence: ({ children }: { children: React.ReactNode }) => children,
    motion: {
      section: React.forwardRef<
        HTMLElement,
        React.HTMLAttributes<HTMLElement> & {
          initial?: unknown;
          animate?: unknown;
          exit?: unknown;
          transition?: typeof motionCapture.transition;
        }
      >(function MotionSection(
        { initial, animate, exit, transition, children, ...sectionProps },
        ref,
      ) {
        void initial;
        void animate;
        void exit;
        motionCapture.transition = transition;
        return React.createElement("section", { ...sectionProps, ref }, children);
      }),
    },
    useReducedMotion: () => false,
  };
});

describe("PortfolioChat", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    Reflect.deleteProperty(Element.prototype, "scrollIntoView");
    delete document.documentElement.dataset.portfolioChatOpen;
    vi.unstubAllGlobals();
  });

  it("opens the Portuguese assistant region and moves focus to the input", async () => {
    render(<PortfolioChat locale="pt" />);

    const trigger = screen.getByRole("button", { name: /abrir chat/i });
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(trigger).toHaveAttribute("aria-controls", "portfolio-chat-panel");
    fireEvent.click(trigger);

    const panel = screen.getByRole("region", {
      name: /assistente do portfolio/i,
    });
    expect(
      panel,
    ).toHaveAttribute("id", "portfolio-chat-panel");
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === "P" &&
          element.textContent?.startsWith("Pronto ·") === true,
      ),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(screen.getByPlaceholderText(/digite sua pergunta/i)).toHaveFocus(),
    );
  });

  it("uses a discrete step easing for the panel transition", () => {
    render(<PortfolioChat locale="pt" />);
    fireEvent.click(screen.getByRole("button", { name: /abrir chat/i }));

    const ease = motionCapture.transition?.ease;
    expect(ease).toBeTypeOf("function");

    const stepEase = ease as (progress: number) => number;
    expect(stepEase(0.1)).toBe(0);
    expect(stepEase(0.34)).toBeCloseTo(1 / 3);
    expect(stepEase(0.66)).toBeCloseTo(1 / 3);
    expect(stepEase(0.67)).toBeCloseTo(2 / 3);
    expect(stepEase(1)).toBe(1);
  });

  it("shows the API error message when a request fails", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      json: async () => ({ error: "Serviço indisponível." }),
    } as unknown as Response);

    render(<PortfolioChat locale="pt" />);
    fireEvent.click(screen.getByRole("button", { name: /abrir chat/i }));
    fireEvent.change(screen.getByPlaceholderText(/digite sua pergunta/i), {
      target: { value: "Quais projetos você criou?" },
    });
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Serviço indisponível.",
    );
    expect(screen.getAllByText("Serviço indisponível.")).toHaveLength(1);
    expect(screen.getByText("Quais projetos você criou?")).toBeInTheDocument();
    expect(fetch).toHaveBeenCalledWith(
      "/api/chat",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({
          message: "Quais projetos você criou?",
          locale: "pt",
        }),
      }),
    );
  });

  it("uses the localized generic error when an error response is not JSON", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      json: async () => {
        throw new SyntaxError("invalid JSON");
      },
    } as unknown as Response);

    render(<PortfolioChat locale="en" />);
    fireEvent.click(screen.getByRole("button", { name: /open portfolio chat/i }));
    fireEvent.change(screen.getByPlaceholderText(/type your question/i), {
      target: { value: "What is your stack?" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "I could not reply right now. Please try again soon.",
    );
    expect(
      screen.getAllByText("I could not reply right now. Please try again soon."),
    ).toHaveLength(1);
  });

  it("shows a localized generic error when the client request times out", async () => {
    vi.useFakeTimers();
    vi.mocked(fetch).mockImplementation((_input, init) => {
      const signal = init?.signal as AbortSignal;
      return new Promise<Response>((_resolve, reject) => {
        signal.addEventListener("abort", () => {
          reject(new DOMException("aborted", "AbortError"));
        });
      });
    });

    render(<PortfolioChat locale="en" />);
    fireEvent.click(screen.getByRole("button", { name: /open portfolio chat/i }));
    fireEvent.change(screen.getByPlaceholderText(/type your question/i), {
      target: { value: "What is your stack?" },
    });
    fireEvent.click(screen.getByRole("button", { name: /send message/i }));

    await act(async () => {
      await vi.advanceTimersByTimeAsync(15_000);
    });

    expect(screen.getByRole("alert")).toHaveTextContent(
      "I could not reply right now. Please try again soon.",
    );
  });

  it("aborts and resets the conversation when the locale changes", async () => {
    let resolveRequest!: (response: Response) => void;
    let requestSignal: AbortSignal | undefined;
    vi.mocked(fetch).mockImplementation((_input, init) => {
      requestSignal = init?.signal as AbortSignal;
      return new Promise<Response>((resolve) => {
        resolveRequest = resolve;
      });
    });

    const { rerender } = render(<PortfolioChat locale="pt" />);
    fireEvent.click(screen.getByRole("button", { name: /abrir chat/i }));
    fireEvent.change(screen.getByPlaceholderText(/digite sua pergunta/i), {
      target: { value: "Pergunta em português" },
    });
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    rerender(<PortfolioChat locale="en" />);

    await waitFor(() => expect(requestSignal?.aborted).toBe(true));
    expect(screen.getByText(/Hi! I am Nasser's portfolio assistant/i)).toBeInTheDocument();
    expect(screen.queryByText(/Olá! Sou o assistente/i)).not.toBeInTheDocument();
    expect(screen.queryByText("Pergunta em português")).not.toBeInTheDocument();
    expect(screen.getByPlaceholderText(/type your question/i)).toHaveValue("");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("status")).not.toBeInTheDocument();

    resolveRequest({
      ok: true,
      json: async () => ({ reply: "Resposta tardia em português." }),
    } as Response);
    await waitFor(() =>
      expect(
        screen.queryByText("Resposta tardia em português."),
      ).not.toBeInTheDocument(),
    );
  });

  it("uses an English region label and restores focus on Escape", async () => {
    render(<PortfolioChat locale="en" />);
    const trigger = screen.getByRole("button", {
      name: /open portfolio chat/i,
    });

    fireEvent.click(trigger);
    expect(
      screen.getByRole("region", { name: /portfolio assistant/i }),
    ).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(trigger).toHaveFocus();
      expect(
        screen.queryByRole("region", { name: /portfolio assistant/i }),
      ).not.toBeInTheDocument();
    });
  });

  it("aborts the active request when closed and ignores its late response", async () => {
    let resolveRequest!: (response: Response) => void;
    let requestSignal: AbortSignal | undefined;
    vi.mocked(fetch).mockImplementation((_input, init) => {
      requestSignal = init?.signal as AbortSignal;
      return new Promise<Response>((resolve) => {
        resolveRequest = resolve;
      });
    });

    render(<PortfolioChat locale="pt" />);
    const trigger = screen.getByRole("button", { name: /abrir chat/i });
    fireEvent.click(trigger);
    fireEvent.change(screen.getByPlaceholderText(/digite sua pergunta/i), {
      target: { value: "Pergunta pendente" },
    });
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }));
    fireEvent.click(screen.getByRole("button", { name: /fechar chat/i }));

    await waitFor(() => {
      expect(requestSignal?.aborted).toBe(true);
      expect(trigger).toHaveFocus();
    });

    resolveRequest({
      ok: true,
      json: async () => ({ reply: "Resposta que chegou tarde." }),
    } as Response);
    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(trigger);
    expect(screen.queryByText("Resposta que chegou tarde.")).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByText(/respondendo/i)).not.toBeInTheDocument();
  });

  it("announces the loading state while waiting for the assistant", async () => {
    let resolveRequest!: (response: Response) => void;
    vi.mocked(fetch).mockReturnValue(
      new Promise<Response>((resolve) => {
        resolveRequest = resolve;
      }),
    );

    render(<PortfolioChat locale="pt" />);
    fireEvent.click(screen.getByRole("button", { name: /abrir chat/i }));
    fireEvent.change(screen.getByPlaceholderText(/digite sua pergunta/i), {
      target: { value: "Qual é sua stack?" },
    });
    fireEvent.click(screen.getByRole("button", { name: /enviar mensagem/i }));

    const log = screen.getByRole("log");
    expect(within(log).getByText(/respondendo/i)).toBeInTheDocument();
    expect(within(log).queryByRole("status")).not.toBeInTheDocument();

    resolveRequest({
      ok: true,
      json: async () => ({ reply: "React e Python." }),
    } as Response);
    expect(await screen.findByText("React e Python.")).toBeInTheDocument();
    expect(Element.prototype.scrollIntoView).toHaveBeenCalled();
  });

  it("rejects messages longer than 500 characters without making a request", () => {
    render(<PortfolioChat locale="pt" />);
    fireEvent.click(screen.getByRole("button", { name: /abrir chat/i }));
    fireEvent.change(screen.getByPlaceholderText(/digite sua pergunta/i), {
      target: { value: "a".repeat(501) },
    });

    expect(screen.getByText(/use até 500 caracteres/i)).toBeInTheDocument();
    expect(fetch).not.toHaveBeenCalled();
  });
});
