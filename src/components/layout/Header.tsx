"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { Logo } from "@/components/shared/Logo";
import { useScrollPosition } from "@/hooks/useScrollPosition";
import { Locale } from "@/i18n/config";
import { Dictionary } from "@/i18n/getDictionary";
import { cn } from "@/lib/utils";

interface HeaderProps {
  dictionary: Dictionary;
  locale: Locale;
}

export function Header({ dictionary, locale }: HeaderProps) {
  const { isScrolled } = useScrollPosition();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("");
  const mobileMenuButtonRef = useRef<HTMLButtonElement>(null);
  const { navigation, header } = dictionary;
  const navigationLabel =
    locale === "pt" ? "Navegação principal" : "Primary navigation";

  useEffect(() => {
    let frame = 0;

    const updateActiveSection = () => {
      const sections = navigation.map((link) => link.href.replace("#", ""));
      const lastSection = sections.at(-1);
      const documentHeight = document.documentElement.scrollHeight;
      const isAtPageBottom =
        documentHeight > window.innerHeight &&
        window.scrollY + window.innerHeight >= documentHeight - 1;

      if (isAtPageBottom && lastSection) {
        setActiveSection((current) =>
          current === lastSection ? current : lastSection
        );
        return;
      }

      for (const section of sections.reverse()) {
        const element = document.getElementById(section);
        if (element && element.getBoundingClientRect().top <= 150) {
          setActiveSection((current) => (current === section ? current : section));
          break;
        }

        if (section === sections[sections.length - 1]) {
          setActiveSection("");
        }
      }
    };

    const handleScroll = () => {
      if (frame) {
        return;
      }

      frame = window.requestAnimationFrame(() => {
        updateActiveSection();
        frame = 0;
      });
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.cancelAnimationFrame(frame);
    };
  }, [navigation]);

  useEffect(() => {
    if (!isMobileMenuOpen) {
      return;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsMobileMenuOpen(false);
        mobileMenuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isMobileMenuOpen]);

  const navigationLinkClassName = (href: string) =>
    cn(
      "pixel-nav-link focus-pixel border-2 px-3 py-2 font-display text-xs font-bold uppercase tracking-wide transition-colors focus:outline-none",
      activeSection === href.replace("#", "")
        ? "border-accent bg-accent text-white"
        : "border-transparent text-foreground hover:border-border hover:bg-card"
    );

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-40 border-b-2 transition-[background-color,box-shadow,border-color] duration-150",
        isScrolled
          ? "border-border bg-card/95 py-3 shadow-[0_4px_0_rgba(8,26,60,0.12)] backdrop-blur-sm"
          : "border-transparent bg-transparent py-4 md:py-3"
      )}
    >
      <div className="container mx-auto flex items-center justify-between px-4 sm:px-6">
        <Logo href={`/${locale}`} />

        <nav
          className="hidden items-center gap-1 md:flex"
          aria-label={navigationLabel}
        >
          {navigation.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={navigationLinkClassName(link.href)}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center md:flex">
          <LanguageSwitcher locale={locale} />
        </div>

        <button
          ref={mobileMenuButtonRef}
          className="pixel-button focus-pixel grid size-10 place-items-center border-foreground bg-card text-foreground focus:outline-none md:hidden"
          onClick={() => setIsMobileMenuOpen((current) => !current)}
          aria-label={header.menuAriaLabel}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-navigation"
        >
          {isMobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {isMobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="pixel-mobile-navigation pixel-card mx-4 mt-3 bg-card p-4 md:hidden"
        >
          <nav className="flex flex-col gap-2" aria-label={navigationLabel}>
            {navigation.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setIsMobileMenuOpen(false)}
                className={navigationLinkClassName(link.href)}
              >
                {link.label}
              </a>
            ))}
            <LanguageSwitcher locale={locale} className="mt-2 self-start" />
          </nav>
        </div>
      )}
    </header>
  );
}
