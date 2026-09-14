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

  it("renders the 3 featured dishes with images", () => {
    renderMenuHorizontal();

    expect(
      screen.getByTestId("menu-item-poulet-braise-texas")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("menu-item-travers-porc-fume")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("menu-item-texas-monster-burger")
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { name: /Poulet Braisé Texas/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Travers de Porc Fumé/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Texas Monster Burger/i })
    ).toBeInTheDocument();
  });

  it("renders the prices for all 3 featured items", () => {
    renderMenuHorizontal();

    const poulet = screen.getByTestId("menu-item-poulet-braise-texas");
    const ribs = screen.getByTestId("menu-item-travers-porc-fume");
    const burger = screen.getByTestId("menu-item-texas-monster-burger");

    expect(within(poulet).getByText(/3\s?500.*6\s?500.*FCFA/i)).toBeInTheDocument();
    expect(within(ribs).getByText(/7\s?500 FCFA/i)).toBeInTheDocument();
    expect(within(burger).getByText(/6\s?500 FCFA/i)).toBeInTheDocument();
  });

  it("adds a dish to the cart when clicking the minimalist add button", () => {
    renderMenuHorizontal();

    const probe = screen.getByTestId("cart-quantity-probe");
    expect(probe).toHaveTextContent("0");

    const addButtons = screen.getAllByRole("button", {
      name: /ajouter au panier/i,
    });
    expect(addButtons).toHaveLength(3);

    // Click on Texas Monster Burger add button
    fireEvent.click(addButtons[2]);

    expect(probe).toHaveTextContent("1");
  });

  it("renders floating image containers with the correct images", () => {
    renderMenuHorizontal();

    const burgerImg = screen.getByAltText(/Texas Monster Burger/i);
    expect(burgerImg).toBeInTheDocument();
  });
});
