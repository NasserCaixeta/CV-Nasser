import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ScrollToTop } from "@/components/layout/ScrollToTop";
import { LoadingScreen } from "@/components/shared/LoadingScreen";
import { PortfolioChat } from "@/components/shared/PortfolioChat";
import { HeroSection } from "@/components/sections/HeroSection";
import { SocialStrip } from "@/components/sections/SocialStrip";
import { AboutSection } from "@/components/sections/AboutSection";
import { StackSection } from "@/components/sections/StackSection";
import { ProjectsSection } from "@/components/sections/ProjectsSection";
import { ContactSection } from "@/components/sections/ContactSection";
import { getDictionary } from "@/i18n/getDictionary";
import { isLocale } from "@/i18n/config";

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function Home({ params }: HomePageProps) {
  const { locale: localeParam } = await params;

  if (!isLocale(localeParam)) {
    notFound();
  }

  const dictionary = getDictionary(localeParam);

  return (
    <>
      <LoadingScreen
        ariaLabel={dictionary.loading.ariaLabel}
        label={dictionary.loading.label}
      />
      <a
        href="#main-content"
        className="focus-pixel fixed left-4 top-4 z-[100] -translate-y-24 border-2 border-foreground bg-card px-4 py-3 font-display text-xs font-bold uppercase text-foreground shadow-[4px_4px_0_#b9cbe3] transition-transform focus:translate-y-0 focus:outline-none"
      >
        {dictionary.accessibility.skipToContent}
      </a>
      <Header dictionary={dictionary} locale={localeParam} />
      <main id="main-content" tabIndex={-1} className="scroll-mt-24 outline-none">
        <HeroSection dictionary={dictionary} />
        <SocialStrip dictionary={dictionary} />
        <AboutSection dictionary={dictionary} />
        <ProjectsSection dictionary={dictionary} locale={localeParam} />
        <StackSection dictionary={dictionary} />
        <ContactSection dictionary={dictionary} />
      </main>
      <Footer dictionary={dictionary} />
      <ScrollToTop ariaLabel={dictionary.scrollToTop.ariaLabel} />
      <PortfolioChat locale={localeParam} />
    </>
  );
}
