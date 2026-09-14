import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { Storytelling } from "./Storytelling";

vi.mock("@gsap/react", () => ({
  useGSAP: vi.fn(),
}));

vi.mock("gsap", () => {
  const mockTimeline = {
    to: vi.fn().mockReturnThis(),
    fromTo: vi.fn().mockReturnThis(),
    kill: vi.fn(),
  };
  return {
    default: {
      timeline: vi.fn(() => mockTimeline),
      fromTo: vi.fn(),
      to: vi.fn(),
      registerPlugin: vi.fn(),
    },
    gsap: {
      timeline: vi.fn(() => mockTimeline),
      fromTo: vi.fn(),
      to: vi.fn(),
      registerPlugin: vi.fn(),
    },
  };
});

vi.mock("gsap/ScrollTrigger", () => ({
  ScrollTrigger: {
    create: vi.fn(() => ({ kill: vi.fn() })),
    refresh: vi.fn(),
  },
}));

describe("Storytelling component (Act 2.5)", () => {
  it("renders the sensory storytelling section with the braise video and fer rouge headline", () => {
    render(<Storytelling isAppReady={true} />);

    expect(screen.getByRole("region", { name: /storytelling/i })).toBeInTheDocument();
    expect(screen.getByText(/La Règle d'Abidjan/i)).toBeInTheDocument();
    expect(screen.getByText(/LE CHARBON PARLE/i)).toBeInTheDocument();
    expect(screen.getByText(/LA VIANDE ÉCOUTE/i)).toBeInTheDocument();
    expect(screen.getByText(/400 DEGRÉS\. ZÉRO TRICHE/i)).toBeInTheDocument();
    expect(screen.getByTestId("storytelling-video")).toHaveAttribute("src", "/loop-braise.mp4");
  });

  it("renders the Abidjan culinary oath and typography", () => {
    render(<Storytelling isAppReady={true} />);

    expect(screen.getByText(/Serment Texas GrillZ Abidjan/i)).toBeInTheDocument();
    expect(screen.getByText(/Le fer marque\. La fumée pénètre\. La braise dicte sa loi\./i)).toBeInTheDocument();
    expect(screen.getByText(/400°C \/\/ FLAMME VIVE/i)).toBeInTheDocument();
  });
});
