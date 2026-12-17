import { LanguageSwitcher } from "@/components/shared/LanguageSwitcher";
import { ScrollProgress } from "@/components/layout/ScrollProgress";
import { Dictionary } from "@/i18n/getDictionary";
import { Locale } from "@/i18n/config";

interface HeaderProps {
  dictionary: Dictionary;
  locale: Locale;
  /** scroll progress bar, shown only on the home page */
  showProgress?: boolean;
}

export function Header({ dictionary, locale, showProgress = false }: HeaderProps) {
  const { navigation, personal, header } = dictionary;

  return (
    <header className="site-header">
      <a className="brand" href={`/${locale}#top`}>
        <i aria-hidden="true" />
        {personal.name.toUpperCase()}
      </a>
      <nav className="site-nav" aria-label={header.navAriaLabel}>
        {navigation.map((link) => (
          <a key={link.href} href={`/${locale}${link.href}`}>
            {link.label}
          </a>
        ))}
      </nav>
      <div className="header-end">
        <LanguageSwitcher locale={locale} />
        <span className="live">
          <i aria-hidden="true" />
          {header.available}
        </span>
      </div>
      {showProgress && <ScrollProgress />}
    </header>
  );
}
