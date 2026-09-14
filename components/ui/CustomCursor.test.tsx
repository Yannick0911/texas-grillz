import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { CustomCursor } from "./CustomCursor";

describe("CustomCursor component", () => {
  beforeEach(() => {
    // Stub matchMedia for pointer: fine
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query.includes("pointer: fine"),
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }));
  });

  it("renders the custom cursor element with mix-blend-difference", () => {
    render(<CustomCursor />);
    const cursor = screen.getByTestId("custom-cursor");
    expect(cursor).toBeInTheDocument();
    expect(cursor).toHaveClass("mix-blend-difference");
  });
});
