import { describe, expect, it } from "vitest";

import { redirect } from "next/navigation";

describe("next/navigation mock", () => {
  it("throws a redirect sentinel containing the destination", () => {
    expect(() => redirect("/pt")).toThrow("NEXT_REDIRECT:/pt");
  });
});
