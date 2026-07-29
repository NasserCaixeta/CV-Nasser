import { describe, expect, it, vi } from "vitest";
import { metadata as rootMetadata } from "./layout";
import { generateMetadata as generateLocaleMetadata } from "./[locale]/layout";

vi.mock("next/font/google", () => ({
  DM_Sans: () => ({ variable: "--font-dm-sans" }),
  Pixelify_Sans: () => ({ variable: "--font-pixel" }),
  Sora: () => ({ variable: "--font-sora" }),
}));

describe("site metadata", () => {
  it("uses the production domain and a coherent card without an image", () => {
    expect(rootMetadata.metadataBase?.toString()).toBe(
      "https://nassercaixeta.dev/",
    );
    expect(rootMetadata.openGraph).toMatchObject({
      url: "https://nassercaixeta.dev",
      siteName: "Nasser Caixeta Portfolio",
    });
    expect(rootMetadata.twitter).toMatchObject({ card: "summary" });
  });

  it("publishes localized canonical and language alternates", async () => {
    const metadata = await generateLocaleMetadata({
      children: null,
      params: Promise.resolve({ locale: "en" }),
    });

    expect(metadata.alternates).toMatchObject({
      canonical: "/en",
      languages: {
        "pt-BR": "/pt",
        "en-US": "/en",
      },
    });
    expect(metadata.openGraph).toMatchObject({
      url: "/en",
      siteName: "Nasser Caixeta Portfolio",
      locale: "en_US",
    });
    expect(metadata.twitter).toMatchObject({ card: "summary" });
  });
});
