import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { EmbersBackground } from "./EmbersBackground";

describe("EmbersBackground component", () => {
  beforeEach(() => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      clearRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
    } as unknown as RenderingContext);
  });

  it("renders the canvas element with embers-background test ID and fixed styling", () => {
    render(<EmbersBackground />);

    const canvas = screen.getByTestId("embers-background");
    expect(canvas).toBeInTheDocument();
    expect(canvas).toHaveClass("fixed");
    expect(canvas).toHaveClass("inset-0");
    expect(canvas).toHaveClass("pointer-events-none");
    expect(canvas).toHaveClass("z-0");
  });
});
