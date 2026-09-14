import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { Locations } from "./Locations";

vi.mock("@gsap/react", () => ({
  useGSAP: vi.fn(),
}));

vi.mock("gsap", () => {
  return {
    default: {
      fromTo: vi.fn(),
      to: vi.fn(),
      quickTo: vi.fn(() => vi.fn()),
      registerPlugin: vi.fn(),
    },
    gsap: {
      fromTo: vi.fn(),
      to: vi.fn(),
      quickTo: vi.fn(() => vi.fn()),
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

describe("Locations component (Act 6)", () => {
  it("renders the 5 branches and braise glow", () => {
    render(<Locations isAppReady={true} />);

    expect(screen.getByRole("region", { name: /succursales texas grillz/i })).toBeInTheDocument();
    expect(screen.getByTestId("braise-glow")).toBeInTheDocument();
    expect(screen.getByText("Zone 4 (Marcory)")).toBeInTheDocument();
    expect(screen.getByText("Riviera Jardin (Cocody)")).toBeInTheDocument();
    expect(screen.getByText("Deux-Plateaux (Cocody)")).toBeInTheDocument();
    expect(screen.getByText("Yopougon")).toBeInTheDocument();
    expect(screen.getByText("Cité des Arts (Cocody)")).toBeInTheDocument();
  });

  it("updates the active branch on hover", () => {
    render(<Locations isAppReady={true} />);

    const yopougonItem = screen.getByTestId("branch-item-yopougon");
    fireEvent.mouseEnter(yopougonItem);

    expect(screen.getByText(/Ambiance braise festive/i)).toBeInTheDocument();
  });
});
