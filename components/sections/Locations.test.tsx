import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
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
      ticker: {
        add: vi.fn(),
        remove: vi.fn(),
        lagSmoothing: vi.fn(),
      },
    },
    gsap: {
      fromTo: vi.fn(),
      to: vi.fn(),
      quickTo: vi.fn(() => vi.fn()),
      registerPlugin: vi.fn(),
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

function renderLocations() {
  return render(
    <LanguageProvider>
      <Locations isAppReady={true} />
    </LanguageProvider>
  );
}

describe("Locations component (Act 6)", () => {
  it("renders the 5 branches and braise glow", () => {
    renderLocations();

    expect(screen.getByRole("region", { name: /succursales texas grillz/i })).toBeInTheDocument();
    expect(screen.getByTestId("braise-glow")).toBeInTheDocument();
    expect(screen.getByTestId("branch-item-zone-4")).toBeInTheDocument();
    expect(screen.getByTestId("branch-item-riviera-jardin")).toBeInTheDocument();
    expect(screen.getByTestId("branch-item-deux-plateaux")).toBeInTheDocument();
    expect(screen.getByTestId("branch-item-yopougon")).toBeInTheDocument();
    expect(screen.getByTestId("branch-item-cite-des-arts")).toBeInTheDocument();
  });

  it("updates the active branch on hover", () => {
    renderLocations();

    const yopougonItem = screen.getByTestId("branch-item-yopougon");
    fireEvent.mouseEnter(yopougonItem);

    expect(screen.getByText(/Ambiance braise festive/i)).toBeInTheDocument();
  });

  it("never renders a WhatsApp link without a recipient and shows the demo message", () => {
    renderLocations();

    const links = Array.from(document.querySelectorAll("a"));
    expect(links.some((a) => a.getAttribute("href")?.startsWith("https://wa.me/"))).toBe(false);
    expect(
      screen.getByText(/En version finale, ce bouton ouvrira la commande WhatsApp de la succursale/i)
    ).toBeInTheDocument();
  });
});
