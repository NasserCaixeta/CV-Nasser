import type { Metadata } from "next";
import { DM_Sans, Sora, Tiny5 } from "next/font/google";
import { headers } from "next/headers";
import { htmlLang } from "@/i18n/config";
import {
  DOCUMENT_LOCALE_HEADER,
  getDocumentLocaleFromHeader,
} from "@/i18n/documentLocale";
import "./globals.css";

const sora = Sora({
  subsets: ["latin"],
  variable: "--font-sora",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const pixel = Tiny5({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-pixel",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://nassercaixeta.dev"),
  title: "Nasser Caixeta | Fullstack Developer",
  description:
    "Desenvolvedor Full Stack especializado em automação, proteção de dados e soluções web escaláveis. Python, Node.js, React, TypeScript.",
  icons: {
    icon: [
      {
        url: "/icon.png",
        type: "image/png",
      },
    ],
    shortcut: "/favicon.ico",
  },
  keywords: [
    "Desenvolvedor Full Stack",
    "Software Developer",
    "Python",
    "Node.js",
    "React",
    "TypeScript",
    "Brasília",
  ],
  authors: [{ name: "Nasser Caixeta" }],
  openGraph: {
    title: "Nasser Caixeta | Software Developer",
    description:
      "Desenvolvedor Full Stack especializado em automação, proteção de dados e soluções web escaláveis.",
    url: "https://nassercaixeta.dev",
    siteName: "Nasser Caixeta Portfolio",
    locale: "pt_BR",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "Nasser Caixeta | Software Developer",
    description:
      "Desenvolvedor Full Stack especializado em automação, proteção de dados e soluções web escaláveis.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const requestHeaders = await headers();
  const locale = getDocumentLocaleFromHeader(
    requestHeaders.get(DOCUMENT_LOCALE_HEADER),
  );

  return (
    <html
      lang={htmlLang[locale]}
      className={`${sora.variable} ${dmSans.variable} ${pixel.variable}`}
      suppressHydrationWarning
    >
      <body>{children}</body>
    </html>
  );
}
