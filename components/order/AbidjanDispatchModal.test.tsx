import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { LanguageProvider, useLanguage } from "@/lib/i18n/LanguageContext";
import { CartProvider, useCart } from "@/lib/cart/CartContext";
import { AbidjanDispatchModal } from "./AbidjanDispatchModal";

function Harness() {
  const { addItem, openCartModal } = useCart();
  const { toggleLocale } = useLanguage();
  return (
    <div>
      <button onClick={() => addItem("texas-monster-burger")}>seed</button>
      <button onClick={openCartModal}>open</button>
      <button onClick={toggleLocale}>toggle-locale</button>
      <AbidjanDispatchModal />
    </div>
  );
}

function renderModal() {
  return render(
    <LanguageProvider>
      <CartProvider>
        <Harness />
      </CartProvider>
    </LanguageProvider>
  );
}

describe("AbidjanDispatchModal", () => {
  beforeEach(() => {
    vi.stubGlobal("open", vi.fn());
  });

  it("is not rendered when the cart modal is closed", () => {
    renderModal();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  function fillCustomer() {
    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Awa" } });
    fireEvent.change(screen.getByLabelText("Téléphone"), { target: { value: "07 00 00 00 00" } });
    fireEvent.change(screen.getByLabelText("Lieu de livraison"), { target: { value: "Riviera 3" } });
  }

  it("disables send until a succursale, items, name, phone and location are provided", () => {
    renderModal();
    fireEvent.click(screen.getByText("open"));

    const sendButton = screen.getByRole("button", { name: /transmettre la commande/i });
    expect(sendButton).toBeDisabled();

    fireEvent.click(screen.getByText("seed"));
    fireEvent.click(screen.getByLabelText("Zone 4 (Marcory)"));
    expect(sendButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Nom"), { target: { value: "Awa" } });
    fireEvent.change(screen.getByLabelText("Téléphone"), { target: { value: "abc" } });
    fireEvent.change(screen.getByLabelText("Lieu de livraison"), { target: { value: "Riviera 3" } });
    expect(sendButton).toBeDisabled();

    fireEvent.change(screen.getByLabelText("Téléphone"), { target: { value: "07 00 00 00 00" } });
    expect(sendButton).toBeEnabled();
  });

  it("never opens wa.me without a recipient: shows the demo message and the composed order", () => {
    renderModal();
    fireEvent.click(screen.getByText("open"));
    fireEvent.click(screen.getByText("seed"));
    fireEvent.click(screen.getByLabelText("Zone 4 (Marcory)"));
    fillCustomer();

    fireEvent.click(screen.getByRole("button", { name: /transmettre la commande/i }));

    expect(window.open).not.toHaveBeenCalled();
    expect(
      screen.getByText(/En version finale, ce bouton ouvrira la commande WhatsApp de la succursale/i)
    ).toBeInTheDocument();
    expect(screen.getByTestId("demo-order-message")).toHaveTextContent("ZONE 4 (MARCORY)");
  });

  it("closes when the close button is clicked", () => {
    renderModal();
    fireEvent.click(screen.getByText("open"));
    fireEvent.click(screen.getByRole("button", { name: /fermer/i }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("shows the cart line item name in the active locale", () => {
    renderModal();
    fireEvent.click(screen.getByText("seed"));
    fireEvent.click(screen.getByText("open"));

    expect(screen.getByText(/Texas Monster Burger \(Le Hit 3D\)/)).toBeInTheDocument();

    fireEvent.click(screen.getByText("toggle-locale"));

    expect(screen.getByText(/Texas Monster Burger \(The 3D Hit\)/)).toBeInTheDocument();
    expect(screen.queryByText(/Texas Monster Burger \(Le Hit 3D\)/)).not.toBeInTheDocument();
  });

  it("closes when the Escape key is pressed", () => {
    renderModal();
    fireEvent.click(screen.getByText("open"));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("moves focus into the dialog on open and returns it to the trigger on close", () => {
    renderModal();
    const openButton = screen.getByText("open");
    openButton.focus();
    expect(document.activeElement).toBe(openButton);

    fireEvent.click(openButton);
    expect(screen.getByRole("dialog")).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: /fermer/i }));
    expect(document.activeElement).toBe(openButton);
  });
});
