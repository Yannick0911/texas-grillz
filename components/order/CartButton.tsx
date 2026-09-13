"use client";

import { useCart } from "@/lib/cart/CartContext";

export function CartButton() {
  const { totalQuantity, openCartModal } = useCart();
  const quantity = totalQuantity();
  const pluralLabel = quantity > 1 ? "articles" : "article";

  return (
    <button
      type="button"
      onClick={openCartModal}
      aria-label={`Ouvrir le panier, ${quantity} ${pluralLabel}`}
      className="font-plex-mono"
    >
      {quantity}
    </button>
  );
}
