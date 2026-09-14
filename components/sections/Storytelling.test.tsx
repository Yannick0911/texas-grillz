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
    expect(screen.getByText(/Le Feu Pur & La Craquelure/i)).toBeInTheDocument();
    expect(screen.getByText(/MARQUÉE/i)).toBeInTheDocument();
    expect(screen.getByText(/AU FER/i)).toBeInTheDocument();
    expect(screen.getByTestId("storytelling-video")).toHaveAttribute("src", "/loop-braise.mp4");
  });

  it("renders the key operational metrics (24H, 400°C, 5, 100%)", () => {
    render(<Storytelling isAppReady={true} />);

    expect(screen.getByText("24H")).toBeInTheDocument();
    expect(screen.getByText("400°C")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
    expect(screen.getByText("100%")).toBeInTheDocument();
  });
});
