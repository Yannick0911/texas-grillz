import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { Providers } from "@/components/Providers";
import Home from "./page";

// jsdom does not support WebGL or R3F's reconciler — stub them out.
const mockInvalidate = vi.fn();
const mockState = { invalidate: mockInvalidate };
vi.mock("@react-three/fiber", () => ({
  Canvas: (props: { children?: React.ReactNode }) => <div data-testid="r3f-canvas">{props.children}</div>,
  useThree: (selector?: (s: typeof mockState) => unknown) =>
    typeof selector === "function" ? selector(mockState) : mockState,
  useFrame: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  useGLTF: Object.assign(vi.fn(() => ({ scene: {} })), {
    preload: vi.fn(),
  }),
}));

describe("Home page (Awwwards Reboot — Act 1)", () => {
  it("renders the massive TEXAS GRILLZ title as an h1", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toBeInTheDocument();
    expect(heading).toHaveTextContent("TEXAS GRILLZ");
  });

  it("renders a 3D canvas overlay for the burger model", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByTestId("r3f-canvas")).toBeInTheDocument();
  });
});
