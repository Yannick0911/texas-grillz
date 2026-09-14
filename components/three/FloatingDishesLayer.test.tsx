import { act, render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach, beforeEach } from "vitest";

// jsdom has no WebGL/Canvas renderer, so the real @react-three/fiber Canvas
// (which creates a WebGL context and mounts a custom reconciler) can't run
// here. Stubbing it to a plain div lets us assert on what gets passed into
// the 3D layer without exercising the WebGL rendering itself.
vi.mock("@react-three/fiber", () => ({
  Canvas: (props: { children?: React.ReactNode }) => <div data-testid="r3f-canvas">{props.children}</div>,
}));

vi.mock("@/components/three/FloatingDish", () => ({
  FloatingDish: (props: { modelPath: string }) => <div data-testid="floating-dish" data-model={props.modelPath} />,
}));

import { FloatingDishesLayer } from "./FloatingDishesLayer";

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  callback: IntersectionObserverCallback;
  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }
  observe = vi.fn();
  unobserve = vi.fn();
  disconnect = vi.fn();
  trigger(isIntersecting: boolean) {
    this.callback([{ isIntersecting } as IntersectionObserverEntry], this as unknown as IntersectionObserver);
  }
}

beforeEach(() => {
  MockIntersectionObserver.instances = [];
  vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({} as RenderingContext);
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("FloatingDishesLayer", () => {
  it("does not mount the Canvas before its layer scrolls into view", () => {
    render(<FloatingDishesLayer />);
    expect(screen.queryByTestId("r3f-canvas")).not.toBeInTheDocument();
  });

  it("mounts the Canvas with all three dishes once the IntersectionObserver reports visibility", () => {
    render(<FloatingDishesLayer />);
    act(() => {
      MockIntersectionObserver.instances[0].trigger(true);
    });

    expect(screen.getByTestId("r3f-canvas")).toBeInTheDocument();
    const dishes = screen.getAllByTestId("floating-dish");
    expect(dishes).toHaveLength(3);
    expect(dishes.map((d) => d.getAttribute("data-model"))).toEqual([
      "/models/texas-monster-burger.glb",
      "/models/smokey-bbq-ribs.glb",
      "/models/poulet-braise.glb",
    ]);
  });

  it("falls back to static images, never the Canvas, when WebGL is unsupported", () => {
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);

    render(<FloatingDishesLayer />);
    act(() => {
      MockIntersectionObserver.instances[0]?.trigger(true);
    });

    expect(screen.queryByTestId("r3f-canvas")).not.toBeInTheDocument();
    expect(screen.getByAltText("Texas Monster Burger")).toHaveAttribute(
      "src",
      "/images/menu/texas-monster-burger.jpg"
    );
    expect(screen.getByAltText("Smokey BBQ Ribs")).toHaveAttribute("src", "/images/menu/smokey-bbq-ribs.jpg");
    expect(screen.getByAltText("Poulet braisé")).toHaveAttribute("src", "/images/menu/poulet-braise.jpg");
  });
});
