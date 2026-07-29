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
});
