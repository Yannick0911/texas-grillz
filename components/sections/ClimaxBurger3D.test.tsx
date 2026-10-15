import { render, screen, fireEvent } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Providers } from "@/components/Providers";
import { useCart } from "@/lib/cart/CartContext";
import { ClimaxBurger3D } from "./ClimaxBurger3D";
import { BEST_SELLERS } from "@/lib/data/best-sellers";
import { getMenuItemById } from "@/lib/data/menu";

const mockState = { invalidate: vi.fn() };

vi.mock("@react-three/fiber", () => ({
  Canvas: ({ children }: { children?: React.ReactNode }) => (
    <div data-testid="climax-r3f-canvas">{children}</div>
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
    fromTo: vi.fn().mockReturnThis(),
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

function CartProbe() {
  const { totalQuantity, totalPrice } = useCart();
  return (
    <>
      <div data-testid="cart-total">{totalQuantity()}</div>
      <div data-testid="cart-price">{totalPrice()}</div>
    </>
  );
}

function renderClimax() {
  return render(
    <Providers>
      <CartProbe />
      <ClimaxBurger3D />
    </Providers>
  );
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("ClimaxBurger3D (Act 4 — 3D Climax)", () => {
  it("renders the Climax Burger section with clip wrapper and watermark", () => {
    renderClimax();

    expect(screen.getByLabelText("Les incontournables")).toBeInTheDocument();
    expect(screen.getByTestId("climax-clip-wrapper")).toBeInTheDocument();
  });

  it("renders the 2D posters and no WebGL canvas without desktop capabilities", () => {
    renderClimax();

    expect(screen.getByTestId("climax-3d-canvas-wrapper")).toBeInTheDocument();
    expect(screen.queryByTestId("climax-r3f-canvas")).not.toBeInTheDocument();
    expect(screen.getAllByTestId("climax-poster")).toHaveLength(BEST_SELLERS.length);
  });

  it("renders the Texas Monster title, act badge and price", () => {
    renderClimax();

    expect(screen.getByText(/Les incontournables de la maison/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /TEXAS MONSTER/i })
    ).toBeInTheDocument();
    expect(screen.getByText("6 500 FCFA")).toBeInTheDocument();
  });

  it("adds the Texas Monster burger to the cart on button click", () => {
    renderClimax();

    const probe = screen.getByTestId("cart-total");
    expect(probe).toHaveTextContent("0");

    const orderButton = screen.getByRole("button", {
      name: /Ajouter au panier : Texas Monster Burger/i,
    });
    fireEvent.click(orderButton);

    expect(probe).toHaveTextContent("1");
  });

  it("every best-seller references an existing menu item", () => {
    for (const item of BEST_SELLERS) {
      expect(getMenuItemById(item.id), item.id).toBeDefined();
    }
  });

  it("adding each best-seller adds exactly its displayed price to the cart total", () => {
    renderClimax();
    const pills = screen.getAllByRole("button", { name: /^Voir / });
    expect(pills).toHaveLength(3);

    let expected = 0;
    pills.forEach((pill) => {
      fireEvent.click(pill);
      const priceText = screen.getByTestId("best-seller-price").textContent ?? "";
      const displayed = Number(priceText.replace(/\D/g, ""));
      expect(displayed).toBeGreaterThan(0);
      expected += displayed;
      fireEvent.click(screen.getByRole("button", { name: /^Ajouter au panier : / }));
      expect(screen.getByTestId("cart-price")).toHaveTextContent(String(expected));
    });
  });

  it("opens the section without circular reveal under reduced motion", () => {
    const original = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      ...original(query),
      matches: query === "(prefers-reduced-motion: reduce)",
    })) as typeof window.matchMedia;
    try {
      renderClimax();
      expect(screen.getByTestId("climax-clip-wrapper").style.clipPath).toBe("none");
    } finally {
      window.matchMedia = original;
    }
  });
});
