import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DocumentLanguage } from "./DocumentLanguage";

describe("DocumentLanguage", () => {
  it("updates the document language when the locale changes", () => {
    const { rerender } = render(<DocumentLanguage locale="en" />);

    expect(document.documentElement.lang).toBe("en-US");

    rerender(<DocumentLanguage locale="pt" />);
    expect(document.documentElement.lang).toBe("pt-BR");
  });
});
