"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { PixelPanel } from "@/components/ui/PixelPanel";
import { getDictionary, getSafeLocale } from "@/i18n/getDictionary";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function LocaleError({ error, reset }: ErrorPageProps) {
  const pathname = usePathname();
  const pathLocale = pathname?.split("/").filter(Boolean)[0] ?? "";
  const locale = getSafeLocale(pathLocale);
  const dictionary = getDictionary(locale);

  // Next.js requires the error prop in this boundary contract. Details are
  // intentionally not rendered, logged, or otherwise exposed to the visitor.
  void error;

  return (
    <main className="pixel-grid-bg grid min-h-screen place-items-center px-5 py-16">
      <PixelPanel
        label="500 // runtime-error"
        className="w-full max-w-2xl"
      >
        <div className="flex flex-col items-center px-3 py-8 text-center sm:px-8 sm:py-12">
          <AlertTriangle
            aria-hidden="true"
            className="mb-6 size-14 text-sky-300"
            strokeWidth={1.5}
          />
          <h1 className="font-display text-2xl leading-relaxed sm:text-3xl">
            {dictionary.errorPage.title}
          </h1>
          <p className="mt-5 max-w-lg font-body text-base leading-7 text-sky-100">
            {dictionary.errorPage.description}
          </p>
          <div className="mt-8 flex w-full flex-col justify-center gap-4 sm:flex-row">
            <Button
              type="button"
              onClick={reset}
              className="min-h-11"
            >
              {dictionary.errorPage.retry}
            </Button>
            <Button asChild variant="outline" className="min-h-11">
              <Link href={`/${locale}`}>{dictionary.errorPage.backHome}</Link>
            </Button>
          </div>
        </div>
      </PixelPanel>
    </main>
  );
}
