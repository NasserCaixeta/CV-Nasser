import { describe, expect, it } from "vitest";
import {
  getDictionary,
  getFeaturedProjects,
  getOtherProjects,
} from "./getDictionary";

describe("localized portfolio content", () => {
  it.each(["pt", "en"] as const)(
    "provides pixel portfolio labels for %s",
    (locale) => {
      const dictionary = getDictionary(locale);

      expect(dictionary.hero.eyebrow).toBeTruthy();
      expect(dictionary.hero.scrollHint).toBeTruthy();
      expect(dictionary.hero.sceneAriaLabel).toBeTruthy();
      expect(dictionary.social.github.title).toBeTruthy();
      expect(dictionary.social.linkedin.title).toBeTruthy();
      expect(dictionary.projectsSection.headline).toBeTruthy();
    },
  );

  it.each(["pt", "en"] as const)(
    "keeps three featured projects for %s",
    (locale) => {
      expect(getFeaturedProjects(locale)).toHaveLength(3);
      expect(getOtherProjects(locale).length).toBeGreaterThan(0);
    },
  );

  it.each(["pt", "en"] as const)(
    "keeps the public project links aligned with their implementations for %s",
    (locale) => {
      const projects = getDictionary(locale).projects;
      const projectBySlug = new Map(
        projects.map((project) => [project.slug, project]),
      );

      expect(projectBySlug.get("gois-ticket")?.githubUrl).toBe(
        "https://github.com/NasserCaixeta/PI2-REACT",
      );
      expect(projectBySlug.get("feira-no-ponto")?.githubUrl).toBe(
        "https://github.com/NasserCaixeta/PI3-FrontEnd",
      );
      expect(projectBySlug.get("air-piano")?.githubUrl).toBe(
        "https://github.com/NasserCaixeta/Virtual_Piano",
      );
      expect(projectBySlug.get("barba-rock")?.githubUrl).toBe(
        "https://github.com/NasserCaixeta/template-barbearia",
      );
      expect(projectBySlug.has("tutor-connect")).toBe(false);
    },
  );
});
