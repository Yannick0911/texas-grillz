import { render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/components/Providers";
import Home from "./page";

// ---------------------------------------------------------------------------
// Mocks — jsdom has no WebGL, no Canvas 2D, no GSAP ScrollTrigger DOM
// ---------------------------------------------------------------------------
const caps = vi.hoisted(() => ({ rich: false }));
vi.mock("@/lib/capabilities", () => ({
  useRichMotion: () => caps.rich,
  useExperienceEnabled: () => false,
}));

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
  useProgress: vi.fn(() => ({ progress: 100 })),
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
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
  } as unknown as RenderingContext);
});

afterEach(() => {
  caps.rich = false;
  vi.restoreAllMocks();
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("Home page (Awwwards Reboot — Acts 1 to 4)", () => {
  it("renders the Hero section with TEXAS GRILLZ title and NO 3D canvas in Hero", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    const section = screen.getByLabelText("Hero");
    expect(section).toBeInTheDocument();

    const heading = within(section).getByRole("heading", { level: 1 });
    expect(heading).toHaveTextContent("TEXAS GRILLZ");

    // Hero 3D canvas wrapper must NOT be in the Hero
    expect(screen.queryByTestId("r3f-canvas-wrapper")).not.toBeInTheDocument();
  });

  it("renders the 2D background sequence container with mask-image and scale", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    const seq2D = screen.getByTestId("sequence-2d");
    expect(seq2D).toBeInTheDocument();
    expect(seq2D.style.transform).toContain("scale(2.0)");
    expect(seq2D.style.maskImage).toContain("radial-gradient");
  });

  it("offers a Commander call to action in the hero pointing to an existing menu anchor", () => {
    const { container } = render(
      <Providers>
        <Home />
      </Providers>
    );

    const cta = within(screen.getByLabelText("Hero")).getByRole("link", { name: /commander/i });
    expect(cta).toHaveAttribute("href", "#menu");
    expect(container.querySelector("#menu")).toBeInTheDocument();
  });

  it("shows the hero poster immediately, without loader nor annotations on mobile", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.queryByTestId("seamless-loader")).not.toBeInTheDocument();
    expect(screen.getByTestId("sequence-2d").querySelector("img")).toBeInTheDocument();
    expect(screen.queryAllByTestId("annotation")).toHaveLength(0);
  });

  it("renders all ingredient annotations and dynamic SVG layer on desktop", () => {
    caps.rich = true;
    render(
      <Providers>
        <Home />
      </Providers>
    );

    const svgLayer = screen.getByTestId("hero-svg-annotations");
    expect(svgLayer).toBeInTheDocument();

    const annotations = screen.getAllByTestId("annotation");
    expect(annotations).toHaveLength(4);
    expect(annotations[0]).toHaveTextContent("BRIOCHE TOASTÉE AU BEURRE DE BRAISE");
    expect(annotations[1]).toHaveTextContent("CHEDDAR DU TEXAS AFFINÉ 12 MOIS");
    expect(annotations[2]).toHaveTextContent("DOUBLE STEAK BLACK ANGUS 180G");
    expect(annotations[3]).toHaveTextContent("BACON CROUSTILLANT BOIS DE HÊTRE");
  });

  it("renders the ambient embers background layer", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByTestId("embers-background")).toBeInTheDocument();
  });

  it("renders the Act 2.5 Storytelling section", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByRole("region", { name: /storytelling/i })).toBeInTheDocument();
    expect(screen.getByTestId("storytelling-poster")).toBeInTheDocument();
  });

  it("renders the Act 3 Menu Signature section with all 5 featured items", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByLabelText("Menu Signature")).toBeInTheDocument();
    expect(screen.getByTestId("menu-horizontal-track")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-poulet-braise-texas")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-travers-porc-fume")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-cotelettes-agneau")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-poisson-capitaine-braise")).toBeInTheDocument();
    expect(screen.getByTestId("menu-item-brochettes-boeuf")).toBeInTheDocument();
    expect(screen.queryByTestId("menu-item-texas-monster-burger")).not.toBeInTheDocument();
  });

  it("renders the Act 4 Climax Burger 3D section", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByLabelText("Les incontournables")).toBeInTheDocument();
    expect(screen.getByTestId("climax-3d-canvas-wrapper")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /TEXAS MONSTER/i })).toBeInTheDocument();
  });

  it("renders the Act 5 Chef Maxwell slicing section", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByRole("region", { name: /chef maxwell/i })).toBeInTheDocument();
    expect(screen.getByTestId("chef-slice-top")).toBeInTheDocument();
    expect(screen.getByTestId("chef-slice-bottom")).toBeInTheDocument();
  });

  it("renders the Act 6 Succursales Locations section", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByRole("region", { name: /succursales texas grillz/i })).toBeInTheDocument();
    expect(screen.getByTestId("braise-glow")).toBeInTheDocument();
    expect(screen.getByTestId("branch-item-zone-4")).toBeInTheDocument();
  });
});
