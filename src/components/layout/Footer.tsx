import { Github, Linkedin, Mail } from "lucide-react";
import { Dictionary } from "@/i18n/getDictionary";

interface FooterProps {
  dictionary: Dictionary;
}

export function Footer({ dictionary }: FooterProps) {
  const currentYear = new Date().getFullYear();
  const { personal, footer } = dictionary;
  const actionClassName =
    "pixel-button focus-pixel inline-flex items-center gap-2 border-foreground bg-card px-3 py-2 font-display text-xs font-bold uppercase text-foreground focus:outline-none";

  return (
    <footer className="border-t-2 border-foreground bg-card py-8">
      <div className="container mx-auto flex flex-col items-center justify-between gap-6 px-4 sm:px-6 md:flex-row">
        <p className="text-center text-sm text-muted md:text-left">
          © {currentYear}{footer.separator} {personal.name}. {personal.title}.
        </p>
        <nav className="flex flex-wrap justify-center gap-2" aria-label="Social">
          <a
            href={personal.github}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClassName}
          >
            <Github className="size-4" aria-hidden="true" />
            GitHub
          </a>
          <a
            href={personal.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className={actionClassName}
          >
            <Linkedin className="size-4" aria-hidden="true" />
            LinkedIn
          </a>
          <a href={`mailto:${personal.email}`} className={actionClassName}>
            <Mail className="size-4" aria-hidden="true" />
            E-mail
          </a>
        </nav>
      </div>
    </footer>
  );
}
