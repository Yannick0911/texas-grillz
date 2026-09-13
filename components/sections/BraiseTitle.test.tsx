import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { BraiseTitle } from "./BraiseTitle";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BraiseTitle", () => {
  it("renders the looping video by default (no reduced motion) with the title text in the SVG mask", () => {
    render(<BraiseTitle text="LA BRAISE D'ABIDJAN" />);

    expect(screen.getByRole("heading", { name: "LA BRAISE D'ABIDJAN" })).toBeInTheDocument();
    expect(document.querySelector("video source")).toHaveAttribute("src", "/loop-braise.mp4");
    expect(document.querySelector("img")).not.toBeInTheDocument();
  });

  it("falls back to the static poster when prefers-reduced-motion is set", () => {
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

    render(<BraiseTitle text="LA BRAISE D'ABIDJAN" />);

    expect(document.querySelector("video")).not.toBeInTheDocument();
    // The poster <img> sits inside an `aria-hidden="true"` decorative wrapper (the h1's
    // aria-label already carries the accessible name), so it is intentionally absent from
    // the accessibility tree — query the DOM directly rather than by role.
    expect(document.querySelector("img")).toHaveAttribute("src", "/images/braise-poster.jpg");
  });
});
