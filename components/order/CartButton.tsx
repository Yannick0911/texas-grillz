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
      className="inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-2 font-plex-mono text-sm text-foreground hover:text-accent-braise transition-colors"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5.5 8.5h13l-1.2 11a1.6 1.6 0 0 1-1.6 1.5H8.3a1.6 1.6 0 0 1-1.6-1.5L5.5 8.5Z" />
        <path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" />
        <path d="M12 12.2c-.9 1-1.4 1.9-1.4 2.7a1.4 1.4 0 0 0 2.8 0c0-.8-.5-1.7-1.4-2.7Z" />
      </svg>
      <span>{quantity}</span>
    </button>
  );
}
