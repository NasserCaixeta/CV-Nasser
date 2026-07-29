import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "./route";

function chatRequest(
  body: unknown,
  ip = "203.0.113.10",
) {
  return new Request("http://localhost/api/chat", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: JSON.stringify(body),
  });
}

describe("portfolio chat API context", () => {
  beforeEach(() => {
    vi.stubEnv("GROQ_API_KEY", "test-key");
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("validates empty and oversized messages before checking configuration", async () => {
    vi.stubEnv("GROQ_API_KEY", "");

    const emptyResponse = await POST(
      chatRequest({ message: "  ", locale: "en" }, "203.0.113.11"),
    );
    const longResponse = await POST(
      chatRequest({ message: "a".repeat(501), locale: "en" }, "203.0.113.12"),
    );

    expect(emptyResponse.status).toBe(400);
    expect(longResponse.status).toBe(400);
  });

  it("sends the current featured projects and English locale instruction to Groq", async () => {
    const groqFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        choices: [{ message: { content: "Short answer" } }],
      }),
    });
    vi.stubGlobal("fetch", groqFetch);

    await POST(
      chatRequest(
        { message: "What have you built?", locale: "en" },
        "203.0.113.13",
      ),
    );

    const requestInit = groqFetch.mock.calls[0][1] as RequestInit;
    const payload = JSON.parse(String(requestInit.body)) as {
      messages: { role: string; content: string }[];
    };
    const systemInstruction = payload.messages[0].content;

    expect(systemInstruction).toContain("Nota Técnica");
    expect(systemInstruction).toContain("CaloCount");
    expect(systemInstruction).toContain("Camelbox Finanças");
    expect(systemInstruction).toContain("Always answer in English");
  });

  it("preserves a localized 429 response from the provider", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 429,
        json: async () => ({ error: { message: "provider limit" } }),
      }),
    );

    const response = await POST(
      chatRequest({ message: "Olá", locale: "pt" }, "203.0.113.14"),
    );

    expect(response.status).toBe(429);
    await expect(response.json()).resolves.toEqual({
      error:
        "O assistente atingiu o limite temporário de uso. Tente novamente em instantes.",
    });
  });

  it("returns properly accented Portuguese validation messages", async () => {
    vi.stubEnv("GROQ_API_KEY", "");

    const tooLongResponse = await POST(
      chatRequest({ message: "a".repeat(501), locale: "pt" }, "203.0.113.19"),
    );
    const invalidJsonResponse = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-forwarded-for": "203.0.113.20",
        },
        body: "{",
      }),
    );

    await expect(tooLongResponse.json()).resolves.toEqual({
      error: "Sua mensagem está muito longa. Envie uma pergunta mais curta.",
    });
    await expect(invalidJsonResponse.json()).resolves.toEqual({
      error: "Não foi possível ler sua mensagem.",
    });
  });

  it("rejects an empty provider reply as an upstream failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => ({ choices: [{ message: { content: "  " } }] }),
      }),
    );

    const response = await POST(
      chatRequest({ message: "Hello", locale: "en" }, "203.0.113.15"),
    );

    expect(response.status).toBe(502);
  });

  it("returns 502 for a non-JSON upstream response", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: async () => {
          throw new SyntaxError("invalid provider JSON");
        },
      }),
    );

    const response = await POST(
      chatRequest({ message: "Hello", locale: "en" }, "203.0.113.16"),
    );

    expect(response.status).toBe(502);
  });

  it("aborts a provider request after the server timeout", async () => {
    vi.useFakeTimers();
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((_input, init?: RequestInit) => {
        const signal = init?.signal;
        if (!signal) {
          return Promise.reject(new Error("missing abort signal"));
        }

        return new Promise((_resolve, reject) => {
          signal.addEventListener("abort", () => {
            reject(new DOMException("aborted", "AbortError"));
          });
        });
      }),
    );

    const pendingResponse = POST(
      chatRequest({ message: "Hello", locale: "en" }, "203.0.113.17"),
    );
    await vi.advanceTimersByTimeAsync(12_000);

    expect((await pendingResponse).status).toBe(504);
  });

  it("limits one IP to ten provider requests per minute", async () => {
    const groqFetch = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({
        choices: [{ message: { content: "Short answer" } }],
      }),
    });
    vi.stubGlobal("fetch", groqFetch);

    const responses = [];
    for (let index = 0; index < 11; index += 1) {
      responses.push(
        await POST(
          chatRequest(
            { message: `Question ${index}`, locale: "en" },
            "203.0.113.18",
          ),
        ),
      );
    }

    expect(responses.slice(0, 10).every((response) => response.status === 200)).toBe(
      true,
    );
    expect(responses[10].status).toBe(429);
    expect(groqFetch).toHaveBeenCalledTimes(10);
  });
});
