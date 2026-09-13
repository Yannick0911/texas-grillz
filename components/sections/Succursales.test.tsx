import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider, useCart } from "@/lib/cart/CartContext";
import { Succursales } from "./Succursales";

function StateProbe() {
  const { selectedSuccursaleId, isCartModalOpen } = useCart();
  return (
    <div>
      <span data-testid="succursale">{selectedSuccursaleId ?? "none"}</span>
      <span data-testid="modal-open">{String(isCartModalOpen)}</span>
    </div>
  );
}

describe("Succursales", () => {
  it("renders the 5 succursales with their zones", () => {
    render(
      <LanguageProvider>
        <CartProvider>
          <Succursales />
        </CartProvider>
      </LanguageProvider>
    );
    expect(screen.getAllByRole("article")).toHaveLength(5);
    expect(screen.getByText("Zone 4 (Marcory)")).toBeInTheDocument();
  });

  it("selects the succursale and opens the cart modal when its order button is clicked", () => {
    render(
      <LanguageProvider>
        <CartProvider>
          <StateProbe />
          <Succursales />
        </CartProvider>
      </LanguageProvider>
    );

    const card = screen.getByRole("article", { name: "Yopougon" });
    fireEvent.click(within(card).getByRole("button"));

    expect(screen.getByTestId("succursale")).toHaveTextContent("yopougon");
    expect(screen.getByTestId("modal-open")).toHaveTextContent("true");
  });
});
