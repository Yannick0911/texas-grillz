import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider } from "@/lib/cart/CartContext";
import { Header } from "./Header";

describe("Header", () => {
  it("renders the logo, nav links, language toggle, and cart button", () => {
    render(
      <LanguageProvider>
        <CartProvider>
          <Header />
        </CartProvider>
      </LanguageProvider>
    );

    expect(screen.getByText(/TEXAS/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Menu" })).toHaveAttribute("href", "#catalogue");
    expect(screen.getByRole("link", { name: "Succursales" })).toHaveAttribute("href", "#succursales");
    expect(screen.getByRole("button", { name: /changer de langue/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ouvrir le panier/i })).toBeInTheDocument();
  });
});
