import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getDictionary } from "@/i18n/getDictionary";
import ProjectPage, {
  generateMetadata,
  generateStaticParams,
} from "./page";

describe("localized project page", () => {
  it("renders project content and actions in Portuguese", async () => {
    const project = getDictionary("pt").projects[0];
    const ui = await ProjectPage({
      params: Promise.resolve({ locale: "pt", slug: project.slug }),
    });

    render(ui);

    expect(screen.getByRole("heading", { name: project.title })).toBeInTheDocument();
    expect(
      screen.getByText(project.longDescription ?? project.description),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /github/i })).toBeInTheDocument();
    expect(
      screen.getByRole("img", {
        name: project.imageAlt ?? `Imagem de ${project.title}`,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /voltar/i })).toHaveAttribute(
      "href",
      "/pt#projects",
    );
  });

  it("keeps all localized project routes in static params", async () => {
    const params = await generateStaticParams();
    const expectedRouteCount =
      getDictionary("pt").projects.length + getDictionary("en").projects.length;

    expect(params).toHaveLength(expectedRouteCount);
    expect(params).toContainEqual({ locale: "pt", slug: "nota-tecnica" });
    expect(params).toContainEqual({ locale: "en", slug: "nota-tecnica" });
    expect(params).toContainEqual({ locale: "pt", slug: "air-piano" });
    expect(params).toContainEqual({ locale: "en", slug: "feira-no-ponto" });
    expect(params).toContainEqual({ locale: "pt", slug: "barba-rock" });
  });

  it.each([
    ["pt", "pt_BR"],
    ["en", "en_US"],
  ] as const)(
    "publishes canonical %s metadata without inventing an image",
    async (locale, graphLocale) => {
    const project = getDictionary(locale).projects.find(
      (candidate) => !candidate.image,
    )!;
    const metadata = await generateMetadata({
      params: Promise.resolve({ locale, slug: project.slug }),
    });

    expect(metadata.alternates).toMatchObject({
      canonical: `/${locale}/projects/${project.slug}`,
      languages: {
        "pt-BR": `/pt/projects/${project.slug}`,
        "en-US": `/en/projects/${project.slug}`,
      },
    });
    expect(metadata.openGraph).toMatchObject({
      url: `/${locale}/projects/${project.slug}`,
      siteName: "Nasser Caixeta Portfolio",
      locale: graphLocale,
    });
    expect(metadata.twitter).toMatchObject({ card: "summary" });
    expect(metadata.twitter).not.toHaveProperty("images");
  });

  it("adds the real project image to large social cards when available", async () => {
    const project = getDictionary("en").projects.find(
      (candidate) => !candidate.image,
    )! as {
      image?: string;
      imageAlt?: string;
      slug: string;
    };
    project.image = "/images/project-social.webp";
    project.imageAlt = "Project dashboard";

    try {
      const metadata = await generateMetadata({
        params: Promise.resolve({ locale: "en", slug: project.slug }),
      });

      expect(metadata.openGraph).toMatchObject({
        images: [
          {
            url: "/images/project-social.webp",
            alt: "Project dashboard",
          },
        ],
      });
      expect(metadata.twitter).toMatchObject({
        card: "summary_large_image",
        images: [
          {
            url: "/images/project-social.webp",
            alt: "Project dashboard",
          },
        ],
      });
    } finally {
      delete project.image;
      delete project.imageAlt;
    }
  });

  it("uses the localized project placeholder when detail media fails", async () => {
    const project = getDictionary("pt").projects[0] as {
      image?: string;
      imageAlt?: string;
      slug: string;
      title: string;
    };
    project.image = "/images/broken-detail.webp";
    project.imageAlt = "Prévia do projeto";

    try {
      const ui = await ProjectPage({
        params: Promise.resolve({ locale: "pt", slug: project.slug }),
      });
      render(ui);

      fireEvent.error(
        screen.getByRole("img", { name: "Prévia do projeto" }),
      );
      expect(
        screen.getByRole("img", { name: `Imagem de ${project.title}` }),
      ).not.toHaveAttribute("src");
    } finally {
      delete project.image;
      delete project.imageAlt;
    }
  });

  it.each([
    { locale: "fr", slug: "nota-tecnica" },
    { locale: "pt", slug: "missing-project" },
  ])("rejects invalid route params with notFound", async (params) => {
    await expect(
      ProjectPage({ params: Promise.resolve(params) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
