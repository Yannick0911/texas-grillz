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

  it("disables send until a succursale is chosen and the cart has items", () => {
    renderModal();
    fireEvent.click(screen.getByText("open"));

    const sendButton = screen.getByRole("button", { name: /transmettre la commande/i });
    expect(sendButton).toBeDisabled();

    fireEvent.click(screen.getByText("seed"));
    expect(sendButton).toBeDisabled();

    fireEvent.click(screen.getByLabelText("Zone 4 (Marcory)"));
    expect(sendButton).toBeEnabled();
  });

  it("opens WhatsApp with the placeholder phone and the formatted message on send", () => {
    renderModal();
    fireEvent.click(screen.getByText("open"));
    fireEvent.click(screen.getByText("seed"));
    fireEvent.click(screen.getByLabelText("Zone 4 (Marcory)"));

    fireEvent.click(screen.getByRole("button", { name: /transmettre la commande/i }));

    expect(window.open).toHaveBeenCalledTimes(1);
    const [url, target] = (window.open as ReturnType<typeof vi.fn>).mock.calls[0];
    expect(url).toContain("https://wa.me/PHONE_PLACEHOLDER?text=");
    expect(decodeURIComponent(url.split("text=")[1])).toContain("ZONE 4 (MARCORY)");
    expect(target).toBe("_blank");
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
