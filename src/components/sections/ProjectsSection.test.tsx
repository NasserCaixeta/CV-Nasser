import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getDictionary, getOtherProjects } from "@/i18n/getDictionary";
import { ProjectsSection } from "./ProjectsSection";

vi.mock("@/components/ui/AnimatedElement", () => ({
  AnimatedElement: ({ children }: { children: React.ReactNode }) => children,
}));

describe("ProjectsSection", () => {
  it("renders exactly three featured cards and every remaining project", () => {
    const locale = "pt";
    const dictionary = getDictionary(locale);
    const featuredProjects = dictionary.projects.filter(
      (project) => project.featured,
    );
    const otherProjects = getOtherProjects(locale);
    const { container } = render(
      <ProjectsSection dictionary={dictionary} locale={locale} />,
    );

    expect(
      container.querySelectorAll('[data-project-variant="featured"]'),
    ).toHaveLength(3);
    expect(
      container.querySelectorAll("[data-section-reveal-group]"),
    ).toHaveLength(1);

    for (const project of featuredProjects) {
      expect(
        screen.getByRole("heading", { name: project.title, level: 4 }),
      ).toBeInTheDocument();
    }

    for (const project of otherProjects) {
      expect(
        screen.getByRole("heading", { name: project.title, level: 4 }),
      ).toBeInTheDocument();
    }

    const renderedProjects = Array.from(
      container.querySelectorAll<HTMLElement>("[data-project-slug]"),
      (element) => element.dataset.projectSlug,
    );

    expect(renderedProjects).toHaveLength(dictionary.projects.length);
    expect(new Set(renderedProjects).size).toBe(dictionary.projects.length);
    expect(new Set(dictionary.projects.map((project) => project.title)).size).toBe(
      dictionary.projects.length,
    );
  });

  it("links the first compact project title to its localized detail page", () => {
    const locale = "pt";
    const dictionary = getDictionary(locale);
    const [firstOtherProject] = getOtherProjects(locale);

    render(<ProjectsSection dictionary={dictionary} locale={locale} />);

    expect(
      screen.getByRole("link", { name: firstOtherProject.title }),
    ).toHaveAttribute(
      "href",
      `/${locale}/projects/${firstOtherProject.slug}`,
    );
  });
});
