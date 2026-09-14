import { render } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";

// jsdom has no WebGL context and no @react-three/fiber reconciler, so a real
// <primitive> can't receive a Three.js object as its ref the way it would
// inside a real <Canvas>. These mocks isolate the assertions below to
// FloatingDish's own branching logic (props → useGLTF, guard clauses) rather
// than the WebGL rendering loop itself — same rationale as gsap being
// mocked in GrillToPlate.test.tsx for jsdom's lack of a real layout engine.
const useGLTFMock = vi.fn((path: string) => ({ scene: {}, path }));
vi.mock("@react-three/drei", () => ({
  useGLTF: (path: string) => useGLTFMock(path),
}));

const useFrameMock = vi.fn();
const invalidateMock = vi.fn();
vi.mock("@react-three/fiber", () => ({
  useFrame: (cb: unknown) => useFrameMock(cb),
  useThree: (selector: (state: { invalidate: () => void }) => unknown) => selector({ invalidate: invalidateMock }),
}));

const scrollTriggerCreate = vi.fn();
// Mirrors the gsap mock in GrillToPlate.test.tsx: `context` runs the callback
// immediately and returns the { add, revert, kill } shape @gsap/react's
// useGSAP expects, without going through jsdom's absent layout engine.
vi.mock("gsap", () => {
  const context = (fn?: () => void) => {
    fn?.();
    return { add: (fn2?: () => void) => fn2?.(), revert: () => {}, kill: () => {} };
  };
  return { default: { registerPlugin: vi.fn(), context } };
});
vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: { create: (...args: unknown[]) => scrollTriggerCreate(...args) },
}));

import { FloatingDish } from "./FloatingDish";

afterEach(() => {
  vi.restoreAllMocks();
  useGLTFMock.mockClear();
  useFrameMock.mockClear();
  invalidateMock.mockClear();
  scrollTriggerCreate.mockClear();
});

describe("FloatingDish", () => {
  const baseProps = {
    modelPath: "/models/texas-monster-burger.glb",
    basePosition: [0, 0.2, 0] as [number, number, number],
    parallaxMultiplier: 1,
    sectionSelector: '[aria-label="Nonexistent section"]',
  };

  it("loads the model at the given path", () => {
    render(<FloatingDish {...baseProps} />);
    expect(useGLTFMock).toHaveBeenCalledWith("/models/texas-monster-burger.glb");
  });

  it("registers an idle rotation frame callback", () => {
    render(<FloatingDish {...baseProps} />);
    expect(useFrameMock).toHaveBeenCalledWith(expect.any(Function));
  });

  it("stays inert (no ScrollTrigger) when its target section isn't present in the DOM", () => {
    render(<FloatingDish {...baseProps} />);
    expect(scrollTriggerCreate).not.toHaveBeenCalled();
  });
});
