"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeLabels, locales, Locale } from "@/i18n/config";
import { cn } from "@/lib/utils";

interface LanguageSwitcherProps {
  locale: Locale;
  className?: string;
}

function getLocalizedPath(pathname: string, nextLocale: Locale) {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
    segments[0] = nextLocale;
    return `/${segments.join("/")}`;
  }

  return `/${nextLocale}${pathname === "/" ? "" : pathname}`;
}

export function LanguageSwitcher({ locale, className }: LanguageSwitcherProps) {
  const pathname = usePathname();
  const navigationLabel =
    locale === "pt" ? "Seletor de idioma" : "Language selector";

  return (
    <div
      role="group"
      className={cn(
        "inline-flex items-center border-2 border-border bg-card p-0.5 font-display text-xs font-bold uppercase shadow-[2px_2px_0_#d9e5f3]",
        className
      )}
      aria-label={navigationLabel}
    >
      {locales.map((item) => (
        <span key={item} className="flex items-center">
          <Link
            href={getLocalizedPath(pathname, item)}
            className={cn(
              "focus-pixel border-2 border-transparent px-2 py-1 leading-none transition-colors focus:outline-none",
              item === locale
                ? "border-accent bg-accent text-white"
                : "text-muted hover:bg-background hover:text-foreground"
            )}
            aria-current={item === locale ? "page" : undefined}
          >
            {localeLabels[item]}
          </Link>
        </span>
      ))}
    </div>
  );
}
