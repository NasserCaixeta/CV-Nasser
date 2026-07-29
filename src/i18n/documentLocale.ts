import {
  defaultLocale,
  htmlLang,
  isLocale,
  type Locale,
} from "./config";

export const DOCUMENT_LOCALE_HEADER = "x-document-locale";

export function getDocumentLocaleFromPathname(pathname: string): Locale {
  const firstSegment = pathname.split("/").filter(Boolean)[0];
  return firstSegment && isLocale(firstSegment) ? firstSegment : defaultLocale;
}

export function getDocumentLocaleFromHeader(value: string | null): Locale {
  return value && isLocale(value) ? value : defaultLocale;
}

export function getDocumentHtmlLang(pathname: string): string {
  return htmlLang[getDocumentLocaleFromPathname(pathname)];
}
