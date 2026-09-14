import { render, screen, fireEvent, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/components/Providers";
import { useCart } from "@/lib/cart/CartContext";
import { MenuHorizontal } from "./MenuHorizontal";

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

// Probe component to verify cart integration
function CartQuantityProbe() {
  const { totalQuantity } = useCart();
  return <div data-testid="cart-quantity-probe">{totalQuantity()}</div>;
}

function renderMenuHorizontal() {
  return render(
    <Providers>
      <CartQuantityProbe />
      <MenuHorizontal />
    </Providers>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("MenuHorizontal (Act 3 — Anti-Card Menu)", () => {
  it("renders the section with the signature act label", () => {
    renderMenuHorizontal();

    const section = screen.getByLabelText("Menu Signature");
    expect(section).toBeInTheDocument();
    expect(screen.getByText(/ACTE 3 — SÉLECTION SIGNATURE/i)).toBeInTheDocument();
  });

  it("renders the 5 featured dishes with images (excluding Texas Monster Burger)", () => {
    renderMenuHorizontal();

    expect(
      screen.getByTestId("menu-item-poulet-braise-texas")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("menu-item-travers-porc-fume")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("menu-item-cotelettes-agneau")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("menu-item-poisson-capitaine-braise")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("menu-item-brochettes-boeuf")
    ).toBeInTheDocument();
    expect(
      screen.queryByTestId("menu-item-texas-monster-burger")
    ).not.toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /Poulet Braisé Texas/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Travers de Porc Fumé/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: /Texas Monster Burger/i })
    ).not.toBeInTheDocument();

    // Verify text reveal container is rendered
    expect(
      screen.getByTestId("menu-reveal-poulet-braise-texas")
    ).toBeInTheDocument();
  });

  it("renders the prices and descriptions for all 5 featured items", () => {
    renderMenuHorizontal();

    const poulet = screen.getByTestId("menu-item-poulet-braise-texas");
    const ribs = screen.getByTestId("menu-item-travers-porc-fume");
    const agneau = screen.getByTestId("menu-item-cotelettes-agneau");
    const capitaine = screen.getByTestId("menu-item-poisson-capitaine-braise");
    const brochettes = screen.getByTestId("menu-item-brochettes-boeuf");

    // Prices
    expect(within(poulet).getByText(/3\s?500.*6\s?500.*FCFA/i)).toBeInTheDocument();
    expect(within(ribs).getByText(/7\s?500 FCFA/i)).toBeInTheDocument();
    expect(within(agneau).getByText(/8\s?000 FCFA/i)).toBeInTheDocument();
    expect(within(capitaine).getByText(/6\s?000.*11\s?000.*FCFA/i)).toBeInTheDocument();
    expect(within(brochettes).getByText(/4\s?500 FCFA/i)).toBeInTheDocument();

    // Descriptions
    expect(within(agneau).getByText(/Côtelettes d'agneau fraîches, marinées au thym sauvage/i)).toBeInTheDocument();
    expect(within(capitaine).getByText(/Capitaine frais de la lagune, incisé et garni/i)).toBeInTheDocument();
    expect(within(brochettes).getByText(/Filet de bœuf tendre interfolié de poivrons/i)).toBeInTheDocument();
  });

  it("adds a dish to the cart when clicking the minimalist add button", () => {
    renderMenuHorizontal();

    const probe = screen.getByTestId("cart-quantity-probe");
    expect(probe).toHaveTextContent("0");

    const addButtons = screen.getAllByRole("button", {
      name: /ajouter au panier/i,
    });
    expect(addButtons).toHaveLength(5);

    // Click on ribs add button
    fireEvent.click(addButtons[1]);

    expect(probe).toHaveTextContent("1");
  });

  it("renders floating image containers with mix-blend-screen", () => {
    renderMenuHorizontal();

    const chickenImg = screen.getByAltText(/Poulet Braisé Texas/i);
    expect(chickenImg).toBeInTheDocument();
    expect(chickenImg.className).toContain("mix-blend-screen");
  });
});
