import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DocumentLanguage } from "@/components/shared/DocumentLanguage";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale, openGraphLocale } from "@/i18n/config";

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({
  params,
}: LocaleLayoutProps): Promise<Metadata> {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) {
    return {};
  }

  const dictionary = getDictionary(localeParam);

  return {
    title: dictionary.metadata.title,
    description: dictionary.metadata.description,
    keywords: [...dictionary.metadata.keywords],
    authors: [{ name: dictionary.personal.name }],
    alternates: {
      canonical: `/${localeParam}`,
      languages: {
        "pt-BR": "/pt",
        "en-US": "/en",
      },
    },
    openGraph: {
      title: dictionary.metadata.title,
      description: dictionary.metadata.description,
      url: `/${localeParam}`,
      siteName: dictionary.metadata.siteName,
      locale: openGraphLocale[localeParam],
      type: "website",
    },
    twitter: {
      card: "summary",
      title: dictionary.metadata.title,
      description: dictionary.metadata.description,
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) {
    notFound();
  }

  return (
    <>
      <DocumentLanguage locale={localeParam} />
      {children}
    </>
  );
}
