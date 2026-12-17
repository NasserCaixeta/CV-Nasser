import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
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

  return {
    title: `${project.title} | Nasser Caixeta`,
    description: project.description,
    openGraph: {
      title: `${project.title} | Nasser Caixeta`,
      description: project.description,
      locale: openGraphLocale[localeParam],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Nasser Caixeta`,
      description: project.description,
    },
  };
}

export default async function ProjectPage({ params }: ProjectPageProps) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();

  const dictionary = getDictionary(locale);
  const project = getProjectBySlug(locale, slug);
  if (!project) notFound();

  const { projectPage, projectsSection } = dictionary;

  return (
    <>
      <div className="static-city" aria-hidden="true" />
      <div className="city-shade" aria-hidden="true" />
      <Header dictionary={dictionary} locale={locale} />
      <main className="detail">
        <div className="wrap">
          <article className="card" style={{ flex: "0 1 820px" }}>
            <Link className="back" href={`/${locale}#projects`}>
              ← {projectPage.backToProjects}
            </Link>
            <p className="k cy">{projectsSection.kicker}</p>
            <h1 className="detail-title">{project.title}</h1>
            <div className="tags" style={{ marginBottom: 24 }}>
              {project.technologies.map((tech) => (
                <span key={tech}>{tech}</span>
              ))}
            </div>
            <p className="lead">{project.longDescription || project.description}</p>
            <div className="btns">
              {project.githubUrl && (
                <a className="btn" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                  {projectPage.githubButton}
                </a>
              )}
              {project.liveUrl && (
                <a className="btn o" href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  {projectPage.demoButton}
                </a>
              )}
            </div>
          </article>
        </div>
      </main>
    </>
  );
}
