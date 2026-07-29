import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { getDictionary } from "@/i18n/getDictionary";
import { Header } from "./Header";

describe("Header", () => {
  it("links the accessible brand to the active English home without a resume action", () => {
    render(<Header dictionary={getDictionary("en")} locale="en" />);

    expect(
      screen.getByRole("link", { name: /nasser caixeta/i }),
    ).toHaveAttribute("href", "/en");
    expect(screen.queryByText(/resume|currículo/i)).not.toBeInTheDocument();
  });

  it("renders four navigation links and controls the translated mobile menu", async () => {
    const user = userEvent.setup();
    render(<Header dictionary={getDictionary("en")} locale="en" />);

    expect(screen.getAllByRole("link", { name: /about|stack|projects|contact/i }))
      .toHaveLength(4);
    expect(
      screen.getByRole("navigation", { name: "Primary navigation" }),
    ).toBeInTheDocument();

    const menuButton = screen.getByRole("button", { name: "Toggle menu" });
    expect(menuButton).toHaveAttribute("aria-expanded", "false");

    await user.click(menuButton);

    expect(menuButton).toHaveAttribute("aria-expanded", "true");
    const mobileNavigation = document.getElementById("mobile-navigation");
    expect(mobileNavigation).toBeInTheDocument();
    expect(mobileNavigation).toHaveClass("pixel-mobile-navigation");

    await user.keyboard("{Escape}");
    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(menuButton).toHaveFocus();

    await user.click(menuButton);
    const reopenedMobileNavigation =
      document.getElementById("mobile-navigation");
    const reopenedMobileAboutLink =
      reopenedMobileNavigation?.querySelector('a[href="#about"]');
    expect(reopenedMobileAboutLink).toBeInTheDocument();
    await user.click(reopenedMobileAboutLink!);

    expect(menuButton).toHaveAttribute("aria-expanded", "false");
    expect(document.getElementById("mobile-navigation")).not.toBeInTheDocument();
  });

  it("marks Stack active after scrolling into the Stack section", async () => {
    const sectionPositions = {
      about: -1_000,
      projects: -200,
      stack: 100,
      contact: 500,
    };
    const sectionFixtures = Object.entries(sectionPositions).map(
      ([id, top]) => {
        const section = document.createElement("section");
        section.id = id;
        vi.spyOn(section, "getBoundingClientRect").mockReturnValue({
          top,
        } as DOMRect);
        document.body.appendChild(section);
        return section;
      },
    );

    try {
      render(<Header dictionary={getDictionary("en")} locale="en" />);
      fireEvent.scroll(window);

      await waitFor(() => {
        expect(
          screen.getByRole("link", { name: /^Stack$/ }),
        ).toHaveClass("border-accent", "bg-accent", "text-white");
      });
      expect(
        screen.getByRole("link", { name: /^Projects$/ }),
      ).not.toHaveClass("border-accent");
    } finally {
      sectionFixtures.forEach((section) => section.remove());
    }
  });

  it("marks Contact active when the viewport reaches the document end", async () => {
    const sectionPositions = {
      about: -1_200,
      projects: -500,
      stack: 100,
      contact: 400,
    };
    const sectionFixtures = Object.entries(sectionPositions).map(
      ([id, top]) => {
        const section = document.createElement("section");
        section.id = id;
        vi.spyOn(section, "getBoundingClientRect").mockReturnValue({
          top,
        } as DOMRect);
        document.body.appendChild(section);
        return section;
      },
    );
    const scrollY = vi.spyOn(window, "scrollY", "get").mockReturnValue(1_200);
    const innerHeight = vi
      .spyOn(window, "innerHeight", "get")
      .mockReturnValue(800);
    const scrollHeight = vi
      .spyOn(document.documentElement, "scrollHeight", "get")
      .mockReturnValue(2_000);

    try {
      render(<Header dictionary={getDictionary("en")} locale="en" />);
      fireEvent.scroll(window);

      await waitFor(() => {
        expect(
          screen.getByRole("link", { name: /^Contact$/ }),
        ).toHaveClass("border-accent", "bg-accent", "text-white");
      });
      expect(
        screen.getByRole("link", { name: /^Stack$/ }),
      ).not.toHaveClass("border-accent");
    } finally {
      scrollY.mockRestore();
      innerHeight.mockRestore();
      scrollHeight.mockRestore();
      sectionFixtures.forEach((section) => section.remove());
    }
  });
});
