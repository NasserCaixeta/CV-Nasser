import { describe, expect, it } from "vitest";
import {
  getDocumentHtmlLang,
  getDocumentLocaleFromHeader,
  getDocumentLocaleFromPathname,
} from "./documentLocale";

describe("document locale", () => {
  it("selects English from a nested English pathname", () => {
    expect(getDocumentLocaleFromPathname("/en/projects/foo")).toBe("en");
    expect(getDocumentHtmlLang("/en/projects/foo")).toBe("en-US");
  });

  it("selects Portuguese for Portuguese and fallback paths", () => {
    expect(getDocumentHtmlLang("/pt")).toBe("pt-BR");
    expect(getDocumentHtmlLang("/")).toBe("pt-BR");
    expect(getDocumentHtmlLang("/unknown")).toBe("pt-BR");
  });

  it("validates the internal locale header before root layout selection", () => {
    expect(getDocumentLocaleFromHeader("en")).toBe("en");
    expect(getDocumentLocaleFromHeader("pt")).toBe("pt");
    expect(getDocumentLocaleFromHeader("spoofed")).toBe("pt");
    expect(getDocumentLocaleFromHeader(null)).toBe("pt");
  });
});
