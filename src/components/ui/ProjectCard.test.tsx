import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { LocalizedProject } from "@/i18n/getDictionary";
import { ProjectCard } from "./ProjectCard";

const labels = {
  featured: "Destaque",
  githubAriaLabel: "Ver código no GitHub",
  demoAriaLabel: "Ver demo",
  details: "Ver detalhes",
};

const project: LocalizedProject = {
  slug: "nota-tecnica",
  title: "Nota Técnica",
  description: "Histórico veicular completo.",
  technologies: ["React", "FastAPI"],
  githubUrl: "https://github.com/example/project",
  liveUrl: "https://example.com",
  featured: true,
};

describe("ProjectCard", () => {
  it("uses the pixel placeholder when no project image exists", () => {
    const { container } = render(
      <ProjectCard
        project={project}
        labels={labels}
        locale="pt"
        featured
      />,
    );

    expect(
      screen.getByRole("img", { name: project.title }),
    ).toBeInTheDocument();
    expect(container.querySelector("[data-project-motion-card]")).toBeTruthy();
    expect(container.querySelector(".pixel-project-media")).toBeTruthy();
    expect(container.querySelector(".pixel-project-title")).toBeTruthy();
    expect(container.querySelectorAll(".pixel-project-action-icon")).toHaveLength(
      2,
    );
  });

  it("uses the project image and its alt text when provided", () => {
    render(
      <ProjectCard
        project={{
          ...project,
          image: "/images/project.webp",
          imageAlt: "Dashboard da Nota Técnica",
        }}
        labels={labels}
        locale="pt"
        featured
      />,
    );

    expect(
      screen.getByRole("img", { name: "Dashboard da Nota Técnica" }),
    ).toHaveAttribute("src", "/images/project.webp");
  });

  it("keeps localized details and safe external links as siblings", () => {
    const { container } = render(
      <ProjectCard project={project} labels={labels} locale="en" />,
    );

    expect(screen.getByRole("link", { name: project.title })).toHaveAttribute(
      "href",
      "/en/projects/nota-tecnica",
    );
    const githubLink = screen.getByRole("link", {
      name: `${labels.githubAriaLabel}: ${project.title}`,
    });
    const demoLink = screen.getByRole("link", {
      name: `${labels.demoAriaLabel}: ${project.title}`,
    });

    for (const externalLink of [githubLink, demoLink]) {
      expect(externalLink).toHaveAttribute("target", "_blank");
      expect(externalLink).toHaveAttribute("rel", "noopener noreferrer");
    }
    expect(
      screen.getByRole("link", {
        name: `${labels.details}: ${project.title}`,
      }),
    ).toHaveTextContent(labels.details);
    expect(container.querySelector("a a")).not.toBeInTheDocument();
  });

  it("uses the project image in the compact variant when one exists", () => {
    render(
      <ProjectCard
        project={{
          ...project,
          image: "/images/compact-project.webp",
          imageAlt: "Prévia compacta da Nota Técnica",
        }}
        labels={labels}
        locale="pt"
      />,
    );

    expect(
      screen.getByRole("img", { name: "Prévia compacta da Nota Técnica" }),
    ).toHaveAttribute("src", "/images/compact-project.webp");
  });

  it("uses the pixel placeholder in the compact variant without an image", () => {
    render(<ProjectCard project={project} labels={labels} locale="pt" />);

    expect(
      screen.getByRole("img", { name: project.title }),
    ).toBeInTheDocument();
  });

  it("falls back to the pixel placeholder when a project image fails", () => {
    render(
      <ProjectCard
        project={{
          ...project,
          image: "/images/broken-project.webp",
          imageAlt: "Prévia da Nota Técnica",
        }}
        labels={labels}
        locale="pt"
      />,
    );

    fireEvent.error(
      screen.getByRole("img", { name: "Prévia da Nota Técnica" }),
    );

    expect(
      screen.getByRole("img", { name: "Prévia da Nota Técnica" }),
    ).not.toHaveAttribute("src");
  });

  it("retries media when the project image URL changes", () => {
    const { rerender } = render(
      <ProjectCard
        project={{ ...project, image: "/images/broken.webp" }}
        labels={labels}
        locale="pt"
      />,
    );

    fireEvent.error(screen.getByRole("img", { name: project.title }));
    rerender(
      <ProjectCard
        project={{ ...project, image: "/images/replacement.webp" }}
        labels={labels}
        locale="pt"
      />,
    );

    expect(screen.getByRole("img", { name: project.title })).toHaveAttribute(
      "src",
      "/images/replacement.webp",
    );
  });

  it("renders every compact technology as an individual badge", () => {
    render(<ProjectCard project={project} labels={labels} locale="pt" />);

    const technologyList = screen.getByRole("list");
    expect(within(technologyList).getAllByRole("listitem")).toHaveLength(
      project.technologies.length,
    );

    for (const technology of project.technologies) {
      expect(within(technologyList).getByText(technology)).toBeInTheDocument();
    }
    expect(screen.queryByText(project.technologies.join(" · "))).not.toBeInTheDocument();
  });
});
