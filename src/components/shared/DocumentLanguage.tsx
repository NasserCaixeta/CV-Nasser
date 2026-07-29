"use client";

import { useEffect } from "react";
import { htmlLang, Locale } from "@/i18n/config";

export function DocumentLanguage({ locale }: { locale: Locale }) {
  useEffect(() => {
    document.documentElement.lang = htmlLang[locale];
  }, [locale]);

  return null;
}
