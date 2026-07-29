import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PixelPanel } from "./PixelPanel";

describe("PixelPanel", () => {
  it("renders its label and children", () => {
    render(<PixelPanel label="API">GET /projects</PixelPanel>);

    expect(screen.getByText("API")).toBeInTheDocument();
    expect(screen.getByText("GET /projects")).toBeInTheDocument();
  });
});
