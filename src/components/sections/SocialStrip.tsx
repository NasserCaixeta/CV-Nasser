import { Github, Linkedin } from "lucide-react";
import { Dictionary } from "@/i18n/getDictionary";

interface SocialStripProps {
  dictionary: Dictionary;
}

export function SocialStrip({ dictionary }: SocialStripProps) {
  const links = [
    {
      href: dictionary.personal.github,
      title: dictionary.social.github.title,
      description: dictionary.social.github.description,
      icon: Github,
    },
    {
      href: dictionary.personal.linkedin,
      title: dictionary.social.linkedin.title,
      description: dictionary.social.linkedin.description,
      icon: Linkedin,
    },
  ];

  return (
    <section className="border-y-2 border-foreground bg-card" aria-label="Social">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-2">
        {links.map(({ href, title, description, icon: Icon }, index) => (
          <a
            key={href}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            data-social-motion-link
            className={`pixel-social-strip-link pixel-button focus-pixel group flex min-h-32 items-center gap-5 border-x-0 border-y-0 border-foreground bg-card py-7 pl-6 pr-24 text-foreground shadow-none focus:outline-none hover:z-10 hover:bg-background md:px-10 ${
              index === 0 ? "border-b-2 md:border-r-2 md:border-b-0" : ""
            }`}
          >
            <span
              className="pixel-social-strip-icon grid size-14 shrink-0 place-items-center border-2 border-accent bg-accent text-white shadow-[3px_3px_0_#b9cbe3]"
              data-social-motion-icon
            >
              <Icon className="size-7" aria-hidden="true" />
            </span>
            <span
              className="pixel-social-strip-content min-w-0"
              data-overlay-safe-content
            >
              <strong className="block font-display text-base uppercase tracking-wide text-foreground sm:text-lg">
                {title}
              </strong>
              <span className="mt-1 block text-sm text-muted">{description}</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
