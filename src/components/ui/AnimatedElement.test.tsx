import { render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("framer-motion", async () => {
  const React = await import("react");

  return {
    motion: {
      div: React.forwardRef<
        HTMLDivElement,
        React.HTMLAttributes<HTMLDivElement> & {
          initial?: unknown;
          whileInView?: unknown;
          viewport?: unknown;
          transition?: unknown;
          variants?: unknown;
          onUpdate?: unknown;
          onViewportEnter?: unknown;
        }
      >(function MotionDiv(
        {
          children,
          initial,
          whileInView,
          viewport,
          transition,
          variants,
          onUpdate,
          onViewportEnter,
          ...props
        },
        ref,
      ) {
        return React.createElement(
          "div",
          {
            ...props,
            ref,
            "data-motion-initial": String(initial),
            "data-motion-while-in-view": String(whileInView),
            "data-motion-viewport": JSON.stringify(viewport),
            "data-motion-transition": JSON.stringify(transition),
            "data-motion-variants": JSON.stringify(variants),
            "data-motion-update": typeof onUpdate,
            "data-motion-viewport-enter": typeof onViewportEnter,
          },
          children,
        );
      }),
    },
  };
});

import { AnimatedElement } from "./AnimatedElement";

describe("AnimatedElement", () => {
  it("reveals the section content once with the shared continuous motion", () => {
    render(
      <AnimatedElement className="section-content">Content</AnimatedElement>,
    );

    const element = screen.getByText("Content");

    expect(element).toHaveClass("section-content");
    expect(element).toHaveAttribute("data-section-reveal");
    expect(element).toHaveAttribute("data-motion-ready", "true");
    expect(element).toHaveAttribute("data-motion-entered", "false");
    expect(element).toHaveAttribute("data-motion-initial", "hidden");
    expect(element).toHaveAttribute("data-motion-while-in-view", "visible");
    expect(element).toHaveAttribute(
      "data-motion-viewport",
      JSON.stringify({
        once: true,
        amount: "some",
        margin: "0px 0px -15% 0px",
      }),
    );
    expect(element).toHaveAttribute(
      "data-motion-transition",
      JSON.stringify({
        duration: 0.42,
        ease: [0.22, 1, 0.36, 1],
      }),
    );
    expect(element.getAttribute("data-motion-variants")).toContain('"y":16');
    expect(element).toHaveAttribute("data-motion-update", "function");
  });

  it("keeps the server-rendered markup visible until motion is ready", () => {
    const markup = renderToString(
      <AnimatedElement>Server content</AnimatedElement>,
    );

    expect(markup).toContain("data-section-reveal");
    expect(markup).toContain('data-motion-ready="false"');
    expect(markup).toContain('data-motion-initial="hidden"');
  });
});
