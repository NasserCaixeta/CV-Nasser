"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { FileQuestion } from "lucide-react";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { getDictionary, getSafeLocale } from "@/i18n/getDictionary";

export default function LocaleNotFound() {
  const params = useParams<{ locale?: string }>();
  const rawLocale: unknown = params?.locale;
  const localeValue = Array.isArray(rawLocale) ? rawLocale[0] : rawLocale;
  const locale = getSafeLocale(
    typeof localeValue === "string" ? localeValue : "",
  );
  const dictionary = getDictionary(locale);

  return (
    <main className="pixel-grid-bg grid min-h-screen place-items-center px-5 py-16">
      <PixelPanel
        label="404 // not-found"
        className="w-full max-w-2xl"
      >
        <div className="flex flex-col items-center px-3 py-8 text-center sm:px-8 sm:py-12">
          <FileQuestion
            aria-hidden="true"
            className="mb-6 size-14 text-sky-300"
            strokeWidth={1.5}
          />
          <h1 className="font-display text-2xl leading-relaxed sm:text-3xl">
            {dictionary.notFoundPage.title}
          </h1>
          <p className="mt-5 max-w-lg font-body text-base leading-7 text-sky-100">
            {dictionary.notFoundPage.description}
          </p>
          <Link
            href={`/${locale}`}
            className="pixel-button focus-pixel mt-8 inline-flex min-h-11 items-center justify-center border-accent bg-accent px-5 py-3 font-display text-xs uppercase tracking-wide text-white hover:bg-accent-hover"
          >
            {dictionary.notFoundPage.backHome}
          </Link>
        </div>
      </PixelPanel>
    </main>
  );
}
