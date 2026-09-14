import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { ChefMaxwell } from "./ChefMaxwell";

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

describe("ChefMaxwell component (Act 5)", () => {
  it("renders the section with the Chef Maxwell title and sliced halves", () => {
    render(<ChefMaxwell isAppReady={true} />);

    expect(screen.getByRole("region", { name: /chef maxwell/i })).toBeInTheDocument();
    expect(screen.getByText(/CHEF MAXWELL/i)).toBeInTheDocument();
    expect(screen.getByText(/LA LOI DE LA BRAISE/i)).toBeInTheDocument();
    expect(screen.getByTestId("chef-slice-top")).toBeInTheDocument();
    expect(screen.getByTestId("chef-slice-bottom")).toBeInTheDocument();
    expect(screen.getByTestId("chef-blade-flash")).toBeInTheDocument();
    expect(screen.getByTestId("chef-blade-sparks")).toBeInTheDocument();
  });
});
