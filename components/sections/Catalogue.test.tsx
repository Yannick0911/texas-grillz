import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider, useCart } from "@/lib/cart/CartContext";
import { menuItems } from "@/lib/data/menu";
import { Catalogue } from "./Catalogue";

function QuantityProbe() {
  const { totalQuantity } = useCart();
  return <span data-testid="quantity">{totalQuantity()}</span>;
}

function renderCatalogue() {
  return render(
    <LanguageProvider>
      <CartProvider>
        <QuantityProbe />
        <Catalogue />
      </CartProvider>
    </LanguageProvider>
  );
}

describe("Catalogue", () => {
  it("renders every menu category heading", () => {
    renderCatalogue();
    expect(screen.getByText("Grillades & Barbecue")).toBeInTheDocument();
    expect(screen.getByText("Burgers Texas Gourmet")).toBeInTheDocument();
    expect(screen.getByText("Accompagnements")).toBeInTheDocument();
    expect(screen.getByText("Sauces Maison")).toBeInTheDocument();
    expect(screen.getByText("Boissons")).toBeInTheDocument();
  });

  it("renders an 'Ajouter au panier' button only for items that have a price", () => {
    renderCatalogue();
    const priced = menuItems.filter((item) => item.price !== undefined);
    expect(screen.getAllByRole("button", { name: /ajouter au panier/i })).toHaveLength(priced.length);
  });

  it("adds the item to the cart when its button is clicked", () => {
    renderCatalogue();
    const burgerCard = screen.getByRole("article", { name: "Texas Monster Burger (Le Hit 3D)" });
    fireEvent.click(within(burgerCard).getByRole("button", { name: /ajouter au panier/i }));
    expect(screen.getByTestId("quantity")).toHaveTextContent("1");
  });
});
