import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CartProvider, useCart } from "@/lib/cart/CartContext";
import { CartButton } from "./CartButton";

function Harness() {
  const { addItem, isCartModalOpen } = useCart();
  return (
    <div>
      <button onClick={() => addItem("texas-monster-burger")}>seed</button>
      <span data-testid="modal-open">{String(isCartModalOpen)}</span>
      <CartButton />
    </div>
  );
}

describe("CartButton", () => {
  it("shows the current item count and opens the cart modal on click", () => {
    render(
      <CartProvider>
        <Harness />
      </CartProvider>
    );

    const button = screen.getByRole("button", { name: /ouvrir le panier/i });
    expect(button).toHaveTextContent("0");
    expect(button).toHaveAttribute("aria-label", "Ouvrir le panier, 0 article");

    fireEvent.click(screen.getByText("seed"));
    expect(button).toHaveTextContent("1");
    expect(button).toHaveAttribute("aria-label", "Ouvrir le panier, 1 article");

    fireEvent.click(button);
    expect(screen.getByTestId("modal-open")).toHaveTextContent("true");
  });
});
