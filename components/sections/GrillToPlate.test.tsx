import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { GrillToPlate } from "./GrillToPlate";

// jsdom has no real layout engine: every element reports a zero-size
// getBoundingClientRect, which makes a real ScrollTrigger(pin: true) collapse
// start===end and jump straight to progress 1, then crash React Testing
// Library's unmount cleanup when it tries to un-pin (see task-17-report.md).
// That's a jsdom limitation, not a component bug — GSAP's own React
// integration (useGSAP's context.revert()) is the documented-safe pattern in
// a real browser. Mocking gsap here isolates the assertions below to the
// component's actual React rendering/branching logic.
vi.mock("gsap", () => {
  const context = (fn?: () => void) => {
    fn?.();
    return { add: (fn2?: () => void) => fn2?.(), revert: () => {}, kill: () => {} };
  };
  return { default: { registerPlugin: vi.fn(), to: vi.fn(), context } };
});
vi.mock("gsap/ScrollTrigger", () => ({ ScrollTrigger: {} }));

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GrillToPlate", () => {
  it("renders both states with the plated image starting transparent (scrub-driven)", () => {
    render(<GrillToPlate />);

    expect(screen.getByAltText("Viande sur la grille")).toHaveAttribute(
      "src",
      "/images/grill-to-plate/grill-state.jpg"
    );
    const plated = screen.getByAltText("Assiette dressée");
    expect(plated).toHaveAttribute("src", "/images/grill-to-plate/plated-state.jpg");
    expect(plated.style.opacity).toBe("0");
  });

  it("shows the final plated state directly when prefers-reduced-motion is set", () => {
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

    render(<GrillToPlate />);
    expect(screen.getByAltText("Assiette dressée").style.opacity).toBe("1");
  });
});
