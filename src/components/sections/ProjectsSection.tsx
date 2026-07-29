"use client";

import { AnimatedElement } from "@/components/ui/AnimatedElement";
import { Button } from "@/components/ui/Button";
import { ProjectCard } from "@/components/ui/ProjectCard";
import { SectionTitle } from "@/components/ui/SectionTitle";
import { Dictionary, getFeaturedProjects } from "@/i18n/getDictionary";
import { Locale } from "@/i18n/config";
import { Github } from "lucide-react";

interface ProjectsSectionProps {
  dictionary: Dictionary;
  locale: Locale;
}

export function ProjectsSection({ dictionary, locale }: ProjectsSectionProps) {
  const featuredProjects = getFeaturedProjects(locale).slice(0, 3);
  const featuredSlugs = new Set(
    featuredProjects.map((project) => project.slug),
  );
  const otherProjects = dictionary.projects.filter(
    (project) => !featuredSlugs.has(project.slug),
  );
  const { personal, projectsSection, projectCard } = dictionary;

  return (
    <section id="projects" className="py-20 md:py-32">
      <div className="container mx-auto px-6">
        <AnimatedElement>
          <div data-section-reveal-group>
            <SectionTitle
              title={projectsSection.title}
              subtitle={projectsSection.headline}
            />

            {/* Featured Projects */}
            {featuredProjects.length > 0 && (
              <div className="mb-12">
                <h3 className="font-display text-2xl font-bold text-foreground mb-6">
                  {projectsSection.featuredTitle}
                </h3>
                <div className="grid gap-7 md:grid-cols-3">
                  {featuredProjects.map((project) => (
                    <ProjectCard
                      key={project.slug}
                      project={project}
                      labels={projectCard}
                      locale={locale}
                      featured
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Other Projects Grid */}
            {otherProjects.length > 0 && (
              <h3 className="font-display text-2xl font-bold text-foreground mb-6">
                {projectsSection.otherTitle}
              </h3>
            )}
            <div className="mb-12 grid gap-5 md:grid-cols-2">
              {otherProjects.map((project) => (
                <ProjectCard
                  key={project.slug}
                  project={project}
                  labels={projectCard}
                  locale={locale}
                />
              ))}
            </div>

            {/* GitHub CTA */}
            <div className="text-center">
              <Button asChild variant="outline" size="lg">
                <a
                  href={personal.github}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Github aria-hidden="true" className="mr-2" size={20} />
                  {projectsSection.githubCta}
                </a>
              </Button>
            </div>
          </div>
        </AnimatedElement>
      </div>
    </section>
  );
}
