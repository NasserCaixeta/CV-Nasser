import { en } from "./dictionaries/en";
import { pt } from "./dictionaries/pt";
import { Locale } from "./config";
import type { StackCategory } from "@/types";

export type LocalizedProject = {
  slug: string;
  title: string;
  description: string;
  longDescription?: string;
  image?: string;
  technologies: readonly string[];
  githubUrl?: string;
  liveUrl?: string;
  featured?: boolean;
};

export type Dictionary = {
  metadata: { title: string; description: string; keywords: readonly string[]; siteName: string };
  /** href is a section id (e.g. "#about"); the header prefixes it with the locale path */
  navigation: readonly { label: string; href: string }[];
  personal: {
    name: string;
    title: string;
    subtitle: string;
    bio: readonly string[];
    email: string;
    location: string;
    linkedin: string;
    github: string;
    highlights: readonly string[];
  };
  hero: { tagline: string; enterCta: string };
  about: { kicker: string; title: string };
  projectsSection: { kicker: string; title: string; intro: string; featured: string; githubCta: string };
  stack: { kicker: string; title: string; categories: readonly { key: StackCategory; title: string }[] };
  contact: { kicker: string; title: string; subtitle: string };
  header: { available: string; navAriaLabel: string };
  city: { loading: string; hint: string };
  footer: { builtWith: string; credits: string };
  projectPage: { notFound: string; backToProjects: string; githubButton: string; demoButton: string };
  projects: readonly LocalizedProject[];
};

const dictionaries: Record<Locale, Dictionary> = { pt, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export function getProjectBySlug(locale: Locale, slug: string) {
  return getDictionary(locale).projects.find((project) => project.slug === slug);
}

/** Featured projects first, otherwise in dictionary order. */
export function getProjectsFeaturedFirst(locale: Locale) {
  const projects = getDictionary(locale).projects;
  return [...projects.filter((p) => p.featured), ...projects.filter((p) => !p.featured)];
}
