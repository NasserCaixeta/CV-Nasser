import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, Github } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ProjectMedia } from "@/components/ui/ProjectMedia";
import { getDictionary, getProjectBySlug } from "@/i18n/getDictionary";
import { isLocale, locales, openGraphLocale } from "@/i18n/config";

interface ProjectPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

export async function generateStaticParams() {
  return locales.flatMap((locale) =>
    getDictionary(locale).projects.map((project) => ({
      locale,
      slug: project.slug,
    }))
  );
}

export async function generateMetadata({
  params,
}: ProjectPageProps): Promise<Metadata> {
  const { locale: localeParam, slug } = await params;

  if (!isLocale(localeParam)) {
    return {};
  }

  const dictionary = getDictionary(localeParam);
  const project = getProjectBySlug(localeParam, slug);

  if (!project) {
    return { title: dictionary.projectPage.notFound };
  }

  const projectPath = `/${localeParam}/projects/${project.slug}`;
  const socialImage = project.image
    ? {
        url: project.image,
        alt: project.imageAlt ?? project.title,
      }
    : undefined;

  return {
    title: `${project.title} | Nasser Caixeta`,
    description: project.description,
    alternates: {
      canonical: projectPath,
      languages: {
        "pt-BR": `/pt/projects/${project.slug}`,
        "en-US": `/en/projects/${project.slug}`,
      },
    },
    openGraph: {
      title: `${project.title} | Nasser Caixeta`,
      description: project.description,
      url: projectPath,
      siteName: dictionary.metadata.siteName,
      locale: openGraphLocale[localeParam],
      type: "website",
      ...(socialImage ? { images: [socialImage] } : {}),
    },
    twitter: {
      card: socialImage ? "summary_large_image" : "summary",
      title: `${project.title} | Nasser Caixeta`,
      description: project.description,
      ...(socialImage ? { images: [socialImage] } : {}),
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale: localeParam, slug } = await params;

  if (!isLocale(localeParam)) {
    notFound();
  }

  const dictionary = getDictionary(localeParam);
  const project = getProjectBySlug(localeParam, slug);

  if (!project) {
    notFound();
  }

  const mediaLabel =
    localeParam === "pt"
      ? `Imagem de ${project.title}`
      : `Image of ${project.title}`;

  return (
    <main className="min-h-screen bg-background py-12 sm:py-16">
      <article className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <Link
          href={`/${localeParam}#projects`}
          className="focus-pixel mb-8 inline-flex min-h-11 items-center gap-2 border-2 border-transparent px-2 font-display text-xs uppercase tracking-wide text-accent hover:border-accent"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          {dictionary.projectPage.backToProjects}
        </Link>

        <header className="pixel-border pixel-shadow mb-10 overflow-hidden bg-night text-white">
          <div className="flex items-center justify-between border-b-2 border-sky-300/40 px-4 py-2 font-display text-[10px] uppercase tracking-widest text-sky-100">
            <span>Project.exe</span>
            <span aria-hidden="true">▪ ▪ ▪</span>
          </div>
          <div className="pixel-grid-bg px-5 py-8 sm:px-8 sm:py-10">
            <p className="mb-3 font-display text-xs uppercase tracking-[0.18em] text-accent">
              {dictionary.projectsSection.title}
            </p>
            <h1 className="max-w-4xl font-display text-3xl leading-tight text-foreground sm:text-4xl md:text-5xl">
              {project.title}
            </h1>
          </div>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(18rem,0.85fr)] lg:gap-10">
          <div className="pixel-border pixel-shadow overflow-hidden bg-card">
            <div className="relative aspect-[4/3]">
              <ProjectMedia
                project={project}
                fallbackLabel={mediaLabel}
                sizes="(min-width: 1280px) 40rem, (min-width: 1024px) 55vw, 100vw"
              />
            </div>
          </div>

          <div className="space-y-8">
            <section aria-labelledby="project-description">
              <h2
                id="project-description"
                className="mb-3 font-display text-sm uppercase tracking-wide text-accent"
              >
                {localeParam === "pt" ? "Sobre o projeto" : "About the project"}
              </h2>
              <p className="text-base leading-8 text-muted sm:text-lg">
                {project.longDescription || project.description}
              </p>
            </section>

            <section aria-labelledby="project-technologies">
              <h2
                id="project-technologies"
                className="mb-3 font-display text-sm uppercase tracking-wide text-accent"
              >
                {localeParam === "pt" ? "Tecnologias" : "Technologies"}
              </h2>
              <ul className="flex flex-wrap gap-2" role="list">
                {project.technologies.map((tech) => (
                  <li key={tech}>
                    <Badge variant="accent">{tech}</Badge>
                  </li>
                ))}
              </ul>
            </section>

            <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
              {project.githubUrl && (
                <Button asChild variant="outline" className="min-h-11">
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Github aria-hidden="true" className="mr-2" size={20} />
                    {dictionary.projectPage.githubButton}
                  </a>
                </Button>
              )}
              {project.liveUrl && (
                <Button asChild variant="primary" className="min-h-11">
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <ExternalLink
                      aria-hidden="true"
                      className="mr-2"
                      size={20}
                    />
                    {dictionary.projectPage.demoButton}
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </article>
    </main>
  );
}
