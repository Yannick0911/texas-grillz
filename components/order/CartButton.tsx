"use client";

import { useCart } from "@/lib/cart/CartContext";

export function CartButton() {
  const { totalQuantity, openCartModal } = useCart();

  return (
    <button type="button" onClick={openCartModal} aria-label="Ouvrir le panier" className="font-plex-mono">
      {totalQuantity()}
    </button>
  );
}
