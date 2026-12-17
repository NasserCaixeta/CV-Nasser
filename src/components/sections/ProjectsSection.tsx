import Link from "next/link";
import { Dictionary, getProjectsFeaturedFirst } from "@/i18n/getDictionary";
import { Locale } from "@/i18n/config";

interface ProjectsSectionProps {
  dictionary: Dictionary;
  locale: Locale;
}

export function ProjectsSection({ dictionary, locale }: ProjectsSectionProps) {
  const { projectsSection, personal } = dictionary;
  const projects = getProjectsFeaturedFirst(locale);

  return (
    <section id="projects" className="panel">
      <div className="wrap">
        <div className="card" style={{ flex: "0 1 720px" }}>
          <p className="k">{projectsSection.kicker}</p>
          <h2>{projectsSection.title}</h2>
          <p>{projectsSection.intro}</p>
          <div className="list">
            {projects.map((project, index) => (
              <Link key={project.slug} className="row" href={`/${locale}/projects/${project.slug}`}>
                <span className="n">{String(index + 1).padStart(2, "0")}</span>
                <span className="t">
                  <strong>
                    {project.title}
                    {project.featured && <span className="feat">{projectsSection.featured}</span>}
                  </strong>
                  <small>{project.description}</small>
                </span>
                <em>{project.technologies.slice(0, 3).join(" · ")}</em>
                <span className="arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            ))}
          </div>
          <div className="btns" style={{ marginTop: 24 }}>
            <a className="btn o" href={personal.github} target="_blank" rel="noopener noreferrer">
              {projectsSection.githubCta}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
