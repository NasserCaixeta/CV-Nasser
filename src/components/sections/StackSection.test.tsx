import { render, screen, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { getStackByCategory } from "@/data/stack";
import { pt } from "@/i18n/dictionaries/pt";
import { StackSection } from "./StackSection";

vi.mock("@/components/ui/AnimatedElement", () => ({
  AnimatedElement: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

describe("StackSection", () => {
  it("organiza o inventário em categorias, headings e listas acessíveis", () => {
    const { container } = render(<StackSection dictionary={pt} />);

    expect(
      container.querySelectorAll("[data-section-reveal-group]"),
    ).toHaveLength(1);
    expect(container.querySelectorAll("[data-stack-indicator]")).toHaveLength(
      pt.stack.categories.length,
    );

    for (const category of pt.stack.categories) {
      const heading = screen.getByRole("heading", {
        level: 3,
        name: category.title,
      });
      const categorySection = heading.closest("section");

      expect(categorySection).not.toBeNull();

      const list = within(categorySection!).getByRole("list");
      const technologies = getStackByCategory(category.key);

      expect(within(list).getAllByRole("listitem")).toHaveLength(
        technologies.length,
      );
      for (const technology of technologies) {
        expect(within(list).getByText(technology.name)).toBeVisible();
      }
    }
  });
});
