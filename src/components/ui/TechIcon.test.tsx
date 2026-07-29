import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { TechIcon } from "./TechIcon";

describe("TechIcon", () => {
  it("mantém o card informativo fora do tab order e o ícone decorativo", () => {
    const { container } = render(<TechIcon name="React" icon="react" />);

    const name = screen.getByText("React");
    const card = name.closest("div");
    const image = container.querySelector("img");

    expect(name).toBeVisible();
    expect(card).not.toHaveAttribute("tabindex");
    expect(card).not.toHaveAttribute("role");
    expect(image).toHaveAttribute("alt", "");
    expect(card).toHaveClass("pixel-tech-card");
    expect(container.querySelector(".pixel-tech-icon")).toBeTruthy();
    expect(name).toHaveClass("pixel-tech-label");
  });

  it("preserva a URL Devicon e usa JavaScript como fallback", () => {
    const { container, rerender } = render(
      <TechIcon name="React" icon="react" />,
    );

    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg",
    );

    rerender(<TechIcon name="Custom" icon="unknown-icon" />);

    expect(container.querySelector("img")).toHaveAttribute(
      "src",
      "https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg",
    );
  });
});
