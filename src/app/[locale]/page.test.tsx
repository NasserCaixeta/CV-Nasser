import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Home from "./page";

vi.mock("@/components/layout/Header", () => ({
  Header: () => <header data-testid="header" />,
}));

vi.mock("@/components/layout/Footer", () => ({
  Footer: () => <footer data-testid="footer" />,
}));

vi.mock("@/components/layout/ScrollToTop", () => ({
  ScrollToTop: () => <div data-testid="scroll-to-top" />,
}));

vi.mock("@/components/shared/LoadingScreen", () => ({
  LoadingScreen: () => <div data-testid="loading-screen" />,
}));

vi.mock("@/components/shared/PortfolioChat", () => ({
  PortfolioChat: () => <div data-testid="portfolio-chat" />,
}));

vi.mock("@/components/sections/HeroSection", () => ({
  HeroSection: () => <section data-testid="hero" />,
}));

vi.mock("@/components/sections/SocialStrip", () => ({
  SocialStrip: () => <section data-testid="social" />,
}));

vi.mock("@/components/sections/AboutSection", () => ({
  AboutSection: () => <section data-testid="about" />,
}));

vi.mock("@/components/sections/ProjectsSection", () => ({
  ProjectsSection: () => <section data-testid="projects" />,
}));

vi.mock("@/components/sections/StackSection", () => ({
  StackSection: () => <section data-testid="stack" />,
}));

vi.mock("@/components/sections/ContactSection", () => ({
  ContactSection: () => <section data-testid="contact" />,
}));

describe("localized home assembly", () => {
  it("provides a localized skip link and the approved section order", async () => {
    render(await Home({ params: Promise.resolve({ locale: "pt" }) }));

    const skipLink = screen.getByRole("link", {
      name: "Pular para o conteúdo",
    });
    const main = screen.getByRole("main");

    expect(skipLink).toHaveAttribute("href", "#main-content");
    expect(main).toHaveAttribute("id", "main-content");
    expect(
      Array.from(main.children).map((element) =>
        element.getAttribute("data-testid")
      )
    ).toEqual(["hero", "social", "about", "projects", "stack", "contact"]);

    expect(
      screen.getByTestId("header").compareDocumentPosition(main)
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
    expect(
      main.compareDocumentPosition(screen.getByTestId("footer"))
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });
});
