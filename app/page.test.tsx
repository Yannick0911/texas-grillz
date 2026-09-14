import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/components/Providers";
import Home from "./page";

// ---------------------------------------------------------------------------
// Mocks — jsdom has no WebGL, no Canvas 2D, no GSAP ScrollTrigger DOM
// ---------------------------------------------------------------------------
const mockInvalidate = vi.fn();
const mockState = { invalidate: mockInvalidate };

vi.mock("@react-three/fiber", () => ({
  Canvas: (props: { children?: React.ReactNode }) => (
    <div data-testid="r3f-canvas">{props.children}</div>
  ),
  useThree: (selector?: (s: typeof mockState) => unknown) =>
    typeof selector === "function" ? selector(mockState) : mockState,
  useFrame: vi.fn(),
}));

vi.mock("@react-three/drei", () => ({
  useGLTF: Object.assign(vi.fn(() => ({ scene: {} })), {
    preload: vi.fn(),
  }),
}));

vi.mock("gsap", () => {
  const tl = {
    kill: vi.fn(),
    to: vi.fn().mockReturnThis(),
    from: vi.fn().mockReturnThis(),
    scrollTrigger: null,
  };
  return {
    default: {
      registerPlugin: vi.fn(),
      timeline: vi.fn(() => tl),
      to: vi.fn(),
      from: vi.fn(),
      set: vi.fn(),
      ticker: {
        add: vi.fn(),
        remove: vi.fn(),
        lagSmoothing: vi.fn(),
      },
    },
  };
});

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    create: vi.fn(() => ({ kill: vi.fn() })),
    refresh: vi.fn(),
  },
}));

vi.mock("@gsap/react", () => ({
  useGSAP: vi.fn(),
}));

beforeEach(() => {
  // Stub canvas getContext so the 2D draw path doesn't throw
  vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
    clearRect: vi.fn(),
    drawImage: vi.fn(),
  } as unknown as RenderingContext);
});

afterEach(() => {
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("Home page (Awwwards Reboot — Acts 1 & 2)", () => {
  it("renders the Hero section with TEXAS GRILLZ title", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    const section = screen.getByLabelText("Hero");
    expect(section).toBeInTheDocument();

    const heading = screen.getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("TEXAS GRILLZ");
  });

  it("renders the 3D canvas wrapper", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByTestId("r3f-canvas-wrapper")).toBeInTheDocument();
    expect(screen.getByTestId("r3f-canvas")).toBeInTheDocument();
  });

  it("renders the 2D sequence container (initially invisible)", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    const seq2D = screen.getByTestId("sequence-2d");
    expect(seq2D).toBeInTheDocument();
    expect(seq2D.style.opacity).toBe("0");
  });

  it("renders all 3 ingredient annotations (initially invisible)", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    const annotations = screen.getAllByTestId("annotation");
    expect(annotations).toHaveLength(3);
    for (const ann of annotations) {
      expect(ann.style.opacity).toBe("0");
    }
    expect(annotations[0]).toHaveTextContent("Double steak haché 180 g");
    expect(annotations[1]).toHaveTextContent("Cheddar affiné fondant");
    expect(annotations[2]).toHaveTextContent("Bacon fumé croustillant");
  });

  it("renders the Act 3 Menu Signature section", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByLabelText("Menu Signature")).toBeInTheDocument();
    expect(screen.getByTestId("menu-horizontal-track")).toBeInTheDocument();
  });
});
