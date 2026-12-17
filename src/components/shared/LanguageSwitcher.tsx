"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { localeLabels, locales, Locale } from "@/i18n/config";

function getLocalizedPath(pathname: string, nextLocale: Locale) {
  const segments = pathname.split("/").filter(Boolean);
  if (segments.length > 0 && locales.includes(segments[0] as Locale)) {
    segments[0] = nextLocale;
    return `/${segments.join("/")}`;
  }
  return `/${nextLocale}${pathname === "/" ? "" : pathname}`;
}

export function LanguageSwitcher({ locale }: { locale: Locale }) {
  const pathname = usePathname();

  return (
    <div className="lang">
      {locales.map((item, index) => (
        <span key={item} className="contents">
          <Link
            href={getLocalizedPath(pathname, item)}
            aria-current={item === locale ? "page" : undefined}
            hrefLang={item}
          >
            {localeLabels[item]}
          </Link>
          {index < locales.length - 1 && <span aria-hidden="true">|</span>}
        </span>
      ))}
    </div>
  );
}
