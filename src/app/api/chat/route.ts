import { NextResponse } from "next/server";
import { getDictionary, getFeaturedProjects } from "@/i18n/getDictionary";

const MAX_MESSAGE_LENGTH = 500;
const GROQ_MODEL = "llama-3.1-8b-instant";
const PROVIDER_TIMEOUT_MS = 12_000;
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX_REQUESTS = 10;
const RATE_LIMIT_MAX_ENTRIES = 1_000;

type ChatLocale = "pt" | "en";

type RateLimitEntry = {
  count: number;
  resetAt: number;
};

const rateLimitByIp = new Map<string, RateLimitEntry>();

interface ChatRequestBody {
  message?: unknown;
  locale?: unknown;
}

type GroqChoice = {
  message?: {
    content?: string;
  };
};

function createError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function getLocale(value: unknown): ChatLocale {
  return value === "en" ? "en" : "pt";
}

export function getSystemInstruction(locale: ChatLocale) {
  const dictionary = getDictionary(locale);
  const { personal } = dictionary;
  const featuredProjects = getFeaturedProjects(locale)
    .map((project) => {
      const links = [project.githubUrl, project.liveUrl].filter(Boolean).join(" | ");
      return [
        `- ${project.title}: ${project.description}`,
        `  Technologies: ${project.technologies.join(", ")}.`,
        links ? `  Links: ${links}.` : "",
      ]
        .filter(Boolean)
        .join("\n");
    })
    .join("\n");

  const scopeInstruction =
    locale === "en"
      ? `You are Nasser Caixeta's portfolio assistant. Answer only questions about Nasser, his career, experience, projects, technologies, education, and contact details. Keep answers short, natural, professional, and direct. Never invent information. When the context does not contain an answer, invite the visitor to contact Nasser through LinkedIn, GitHub, or email. Do not describe yourself as an AI; introduce yourself only as the portfolio assistant.`
      : `Você é o assistente do portfólio de Nasser Caixeta. Responda apenas perguntas sobre Nasser, sua carreira, experiência, projetos, tecnologias, formação e formas de contato. Mantenha as respostas curtas, naturais, profissionais e diretas. Nunca invente informações. Quando o contexto não trouxer uma resposta, convide o visitante a falar com Nasser pelo LinkedIn, GitHub ou email. Não se descreva como uma IA; apresente-se apenas como assistente do portfólio.`;

  const languageInstruction =
    locale === "en"
      ? "Always answer in English. If the visitor writes in another language, still answer in English because the current portfolio page is in English."
      : "Sempre responda em português do Brasil. Se o visitante escrever em outro idioma, ainda responda em português porque a página atual do portfólio está em português.";

  return `${scopeInstruction}

Current portfolio information:
- Name: ${personal.name}.
- Positioning: ${personal.title}. ${personal.subtitle}
- Work: ${personal.secondarySubtitle}
- Bio: ${personal.bio.join(" ")}
- Highlights: ${personal.highlights.join(", ")}.
- Contact: ${personal.email} | ${personal.linkedin} | ${personal.github}.

Current featured projects:
${featuredProjects}

${languageInstruction}`;
}

function getMessages(locale: ChatLocale) {
  return {
    notConfigured:
      locale === "en"
        ? "The chat is not configured yet."
        : "O chat ainda não está configurado.",
    invalidJson:
      locale === "en"
        ? "I could not read your message."
        : "Não foi possível ler sua mensagem.",
    empty:
      locale === "en"
        ? "Type a message before sending."
        : "Digite uma mensagem antes de enviar.",
    tooLong:
      locale === "en"
        ? "Your message is too long. Send a shorter question."
        : "Sua mensagem está muito longa. Envie uma pergunta mais curta.",
    rateLimit:
      locale === "en"
        ? "The assistant reached a temporary usage limit. Try again soon."
        : "O assistente atingiu o limite temporário de uso. Tente novamente em instantes.",
    unavailable:
      locale === "en"
        ? "I could not reply right now. Please try again soon."
        : "Não consegui responder agora. Tente novamente em instantes.",
    timeout:
      locale === "en"
        ? "The assistant took too long to reply. Please try again."
        : "O assistente demorou para responder. Tente novamente.",
    emptyReply:
      locale === "en"
        ? "I could not generate a reply right now."
        : "Não consegui gerar uma resposta agora.",
    generic:
      locale === "en"
        ? "An error occurred while contacting the assistant."
        : "Ocorreu um erro ao falar com o assistente.",
  };
}

function getClientIp(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0].trim() || "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string, now = Date.now()) {
  const current = rateLimitByIp.get(ip);

  if (current && current.resetAt > now) {
    if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
      return true;
    }

    current.count += 1;
    return false;
  }

  if (current) {
    rateLimitByIp.delete(ip);
  }

  if (rateLimitByIp.size >= RATE_LIMIT_MAX_ENTRIES) {
    for (const [storedIp, entry] of rateLimitByIp) {
      if (entry.resetAt <= now) {
        rateLimitByIp.delete(storedIp);
      }
    }
  }

  if (rateLimitByIp.size >= RATE_LIMIT_MAX_ENTRIES) {
    const oldestIp = rateLimitByIp.keys().next().value;
    if (typeof oldestIp === "string") {
      rateLimitByIp.delete(oldestIp);
    }
  }

  rateLimitByIp.set(ip, {
    count: 1,
    resetAt: now + RATE_LIMIT_WINDOW_MS,
  });
  return false;
}

function extractGroqText(data: unknown) {
  if (
    typeof data !== "object" ||
    data === null ||
    !("choices" in data) ||
    !Array.isArray(data.choices)
  ) {
    return "";
  }

  return (data.choices as GroqChoice[])
    .map((choice) => choice.message?.content ?? "")
    .filter(Boolean)
    .join(" ")
    .trim();
}

export async function POST(request: Request) {
  let body: ChatRequestBody;

  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return createError("Não foi possível ler sua mensagem.", 400);
  }

  const locale = getLocale(body.locale);
  const messages = getMessages(locale);
  const message = typeof body.message === "string" ? body.message.trim() : "";

  if (!message) {
    return createError(messages.empty, 400);
  }

  if (message.length > MAX_MESSAGE_LENGTH) {
    return createError(messages.tooLong, 400);
  }

  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey) {
    return createError(messages.notConfigured, 500);
  }

  if (isRateLimited(getClientIp(request))) {
    return createError(messages.rateLimit, 429);
  }

  const controller = new AbortController();
  let didTimeout = false;
  const timeout = setTimeout(() => {
    didTimeout = true;
    controller.abort();
  }, PROVIDER_TIMEOUT_MS);

  try {
    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: [
          {
            role: "system",
            content: getSystemInstruction(locale),
          },
          {
            role: "user",
            content: message,
          },
        ],
        temperature: 0.4,
        max_tokens: 220,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 429) {
        return createError(messages.rateLimit, 429);
      }

      return createError(messages.unavailable, 502);
    }

    let data: unknown;
    try {
      data = await response.json();
    } catch {
      return createError(messages.unavailable, 502);
    }

    const text = extractGroqText(data);

    if (!text) {
      return createError(messages.emptyReply, 502);
    }

    return NextResponse.json({ reply: text });
  } catch {
    return createError(
      didTimeout ? messages.timeout : messages.unavailable,
      didTimeout ? 504 : 502,
    );
  } finally {
    clearTimeout(timeout);
  }
}
