import { renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { prefersReducedMotion, useReducedMotion } from "./motion";

const originalMatchMedia = window.matchMedia;

function simulateReducedMotion(matches: boolean) {
  window.matchMedia = vi.fn((query: string) => ({
    matches: query === "(prefers-reduced-motion: reduce)" ? matches : false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;
}

afterEach(() => {
  window.matchMedia = originalMatchMedia;
});

describe("prefersReducedMotion", () => {
  it("renvoie true quand l'utilisateur demande moins d'animations", () => {
    simulateReducedMotion(true);
    expect(prefersReducedMotion()).toBe(true);
  });

  it("renvoie false sinon", () => {
    simulateReducedMotion(false);
    expect(prefersReducedMotion()).toBe(false);
  });
});

describe("useReducedMotion", () => {
  it("suit la préférence du système", () => {
    simulateReducedMotion(true);
    expect(renderHook(() => useReducedMotion()).result.current).toBe(true);
    simulateReducedMotion(false);
    expect(renderHook(() => useReducedMotion()).result.current).toBe(false);
  });
});
