import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { BurgerExplosion } from "./BurgerExplosion";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BurgerExplosion", () => {
  it("renders a canvas by default (no reduced motion)", () => {
    render(<BurgerExplosion />);
    expect(screen.getByLabelText("Texas Monster Burger, ingrédients séparés").tagName).toBe("CANVAS");
  });

  it("falls back to the static final frame when prefers-reduced-motion is set", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList);

    render(<BurgerExplosion />);

    const fallback = screen.getByAltText("Texas Monster Burger, ingrédients séparés");
    expect(fallback.tagName).toBe("IMG");
    expect(fallback).toHaveAttribute("src", "/sequence-burger-alpha/burger_045.webp");
    expect(document.querySelector("canvas")).not.toBeInTheDocument();
  });
});
