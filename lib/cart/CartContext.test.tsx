import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CartProvider, useCart } from "./CartContext";

function Probe() {
  const cart = useCart();
  return (
    <div>
      <span data-testid="quantity">{cart.totalQuantity()}</span>
      <span data-testid="price">{cart.totalPrice()}</span>
      <span data-testid="modal-open">{String(cart.isCartModalOpen)}</span>
      <span data-testid="succursale">{cart.selectedSuccursaleId ?? "none"}</span>
      <button onClick={() => cart.addItem("texas-monster-burger")}>add-burger</button>
      <button onClick={() => cart.addItem("poulet-braise-texas", "Demi")}>add-poulet-demi</button>
      <button onClick={() => cart.updateQuantity("texas-monster-burger", 3)}>set-burger-3</button>
      <button onClick={() => cart.removeItem("texas-monster-burger")}>remove-burger</button>
      <button onClick={cart.clearCart}>clear</button>
      <button onClick={() => cart.setSuccursale("zone-4")}>select-zone-4</button>
      <button onClick={cart.openCartModal}>open</button>
      <button onClick={cart.closeCartModal}>close</button>
    </div>
  );
}

describe("CartContext", () => {
  it("starts empty and closed", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    expect(screen.getByTestId("quantity")).toHaveTextContent("0");
    expect(screen.getByTestId("modal-open")).toHaveTextContent("false");
    expect(screen.getByTestId("succursale")).toHaveTextContent("none");
  });

  it("adds items, sums quantity and price across distinct variants", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("add-poulet-demi"));

    expect(screen.getByTestId("quantity")).toHaveTextContent("3");
    expect(screen.getByTestId("price")).toHaveTextContent(String(6500 * 2 + 3500));
  });

  it("updates quantity, removes a line, and clears the cart", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("set-burger-3"));
    expect(screen.getByTestId("quantity")).toHaveTextContent("3");

    fireEvent.click(screen.getByText("remove-burger"));
    expect(screen.getByTestId("quantity")).toHaveTextContent("0");

    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("clear"));
    expect(screen.getByTestId("quantity")).toHaveTextContent("0");
  });

  it("selects a succursale and opens/closes the modal", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    fireEvent.click(screen.getByText("select-zone-4"));
    expect(screen.getByTestId("succursale")).toHaveTextContent("zone-4");

    fireEvent.click(screen.getByText("open"));
    expect(screen.getByTestId("modal-open")).toHaveTextContent("true");

    fireEvent.click(screen.getByText("close"));
    expect(screen.getByTestId("modal-open")).toHaveTextContent("false");
  });

  it("throws when useCart is used outside the provider", () => {
    const Broken = () => {
      useCart();
      return null;
    };
    expect(() => render(<Broken />)).toThrow("useCart must be used within CartProvider");
  });
});
