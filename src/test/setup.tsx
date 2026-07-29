import React from "react";
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

afterEach(() => {
  cleanup();
});

vi.mock("next/image", () => ({
  default: (
    props: React.ImgHTMLAttributes<HTMLImageElement> & {
      fill?: boolean;
      priority?: boolean;
      unoptimized?: boolean;
    },
  ) => {
    const { fill, priority, unoptimized, ...imageProps } = props;
    void fill;
    void priority;
    void unoptimized;

    return React.createElement("img", imageProps);
  },
}));

vi.mock("next/navigation", () => ({
  usePathname: vi.fn(() => "/pt"),
  useParams: vi.fn(() => ({ locale: "pt" })),
  redirect: vi.fn((href: string) => {
    throw new Error(`NEXT_REDIRECT:${href}`);
  }),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
