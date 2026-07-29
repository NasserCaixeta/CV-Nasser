"use client";

import { Locale } from "@/i18n/config";
import { LocalizedProject } from "@/i18n/getDictionary";
import { Badge } from "./Badge";
import { Card } from "./Card";
import { ProjectMedia } from "./ProjectMedia";
import { ExternalLink, Github } from "lucide-react";
import Link from "next/link";

interface ProjectCardProps {
  project: LocalizedProject;
  labels: {
    featured: string;
    githubAriaLabel: string;
    demoAriaLabel: string;
    details: string;
  };
  locale: Locale;
  featured?: boolean;
}

export function ProjectCard({
  project,
  labels,
  locale,
  featured = false,
}: ProjectCardProps) {
  const detailsHref = `/${locale}/projects/${project.slug}`;

  return (
    <article
      data-project-variant={featured ? "featured" : "compact"}
      data-project-slug={project.slug}
      data-project-motion-card
      className="group/project h-full"
    >
      <Card
        className={
          featured
            ? "flex h-full flex-col overflow-hidden p-0"
            : "h-full p-5"
        }
        hover
      >
        {featured ? (
          <>
            <div className="relative aspect-[4/3] overflow-hidden border-b-2 border-border bg-background">
              <ProjectMedia
                project={project}
                sizes="(min-width: 768px) 33vw, 100vw"
                className="pixel-project-media"
              />
            </div>

            <div className="flex flex-1 flex-col p-6">
              <Badge variant="accent" className="mb-4 self-start">
                {labels.featured}
              </Badge>
              <Link href={detailsHref} className="focus-pixel self-start">
                <h4 className="pixel-project-title font-display text-xl font-bold text-foreground hover:text-accent md:text-2xl">
                  {project.title}
                </h4>
              </Link>
              <p className="mb-5 mt-3 flex-1 leading-relaxed text-muted">
                {project.description}
              </p>
              <TechnologyList technologies={project.technologies} />
              <ProjectLinks
                project={project}
                labels={labels}
                detailsHref={detailsHref}
              />
            </div>
          </>
        ) : (
          <div className="flex h-full gap-4">
            <div className="relative hidden aspect-[4/3] w-20 shrink-0 self-start overflow-hidden border-2 border-border bg-background sm:block">
              <ProjectMedia
                project={project}
                sizes="80px"
                className="pixel-project-media"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col">
              <Link href={detailsHref} className="focus-pixel self-start">
                <h4 className="pixel-project-title font-display text-base font-bold text-foreground hover:text-accent md:text-lg">
                  {project.title}
                </h4>
              </Link>
              <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted">
                {project.description}
              </p>
              <TechnologyList
                technologies={project.technologies}
                compact
              />
              <ProjectLinks
                project={project}
                labels={labels}
                detailsHref={detailsHref}
                compact
              />
            </div>
          </div>
        )}
      </Card>
    </article>
  );
}

function TechnologyList({
  technologies,
  compact = false,
}: {
  technologies: readonly string[];
  compact?: boolean;
}) {
  return (
    <ul
      className={
        compact
          ? "mt-3 flex flex-wrap gap-1.5"
          : "mb-5 flex flex-wrap gap-2"
      }
    >
      {technologies.map((technology) => (
        <li key={technology}>
          <Badge
            variant="outline"
            className={compact ? "px-2 py-0.5 text-[10px]" : undefined}
          >
            {technology}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

function ProjectLinks({
  project,
  labels,
  detailsHref,
  compact = false,
}: {
  project: LocalizedProject;
  labels: ProjectCardProps["labels"];
  detailsHref: string;
  compact?: boolean;
}) {
  return (
    <div
      className={
        compact
          ? "mt-auto flex items-center gap-3 pt-4"
          : "flex items-center gap-4"
      }
    >
      {project.githubUrl && (
        <a
          href={project.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-pixel inline-flex size-11 shrink-0 items-center justify-center border-2 border-transparent text-muted hover:border-border hover:text-accent"
          aria-label={`${labels.githubAriaLabel}: ${project.title}`}
        >
          <Github
            aria-hidden="true"
            className="pixel-project-action-icon size-5"
          />
        </a>
      )}
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="focus-pixel inline-flex size-11 shrink-0 items-center justify-center border-2 border-transparent text-muted hover:border-border hover:text-accent"
          aria-label={`${labels.demoAriaLabel}: ${project.title}`}
        >
          <ExternalLink
            aria-hidden="true"
            className="pixel-project-action-icon size-5"
          />
        </a>
      )}
      <Link
        href={detailsHref}
        aria-label={`${labels.details}: ${project.title}`}
        className="pixel-project-details focus-pixel ml-auto inline-flex min-h-11 items-center border-2 border-transparent px-2 font-display text-xs uppercase tracking-wide text-accent hover:border-border hover:underline"
      >
        {labels.details}
      </Link>
    </div>
  );
}
