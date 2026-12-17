import { notFound } from "next/navigation";
import { CityBackgroundClient } from "@/components/city/CityBackgroundClient";
import { Header } from "@/components/layout/Header";
import { ScrollHint } from "@/components/layout/ScrollHint";
import { PortfolioChat } from "@/components/shared/PortfolioChat";
import { HeroSection } from "@/components/sections/HeroSection";
import { AboutSection } from "@/components/sections/AboutSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { StackSection } from "@/components/sections/StackSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/config";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function Home({ params }: HomePageProps) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const dictionary = getDictionary(locale);

  return (
    <>
      <CityBackgroundClient loadingLabel={dictionary.city.loading} />
      <Header dictionary={dictionary} locale={locale} showProgress />
      <main className="page-main">
        <HeroSection dictionary={dictionary} />
        <AboutSection dictionary={dictionary} />
        <ProjectsSection dictionary={dictionary} locale={locale} />
        <StackSection dictionary={dictionary} />
        <ContactSection dictionary={dictionary} />
      </main>
      <ScrollHint label={dictionary.city.hint} />
      <PortfolioChat locale={locale} />
    </>
  );
}
