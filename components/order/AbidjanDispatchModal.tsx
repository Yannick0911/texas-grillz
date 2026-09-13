"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart/CartContext";
import { succursales, getSuccursaleById } from "@/lib/data/succursales";
import { getMenuItemById } from "@/lib/data/menu";
import { formatOrderMessage } from "@/lib/cart/formatOrderMessage";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function AbidjanDispatchModal() {
  const {
    lines,
    selectedSuccursaleId,
    isCartModalOpen,
    setSuccursale,
    updateQuantity,
    removeItem,
    clearCart,
    closeCartModal,
    totalPrice,
  } = useCart();
  const { t } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedElementRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isCartModalOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeCartModal();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isCartModalOpen, closeCartModal]);

  useEffect(() => {
    if (!isCartModalOpen) return;
    previouslyFocusedElementRef.current = document.activeElement as HTMLElement | null;
    dialogRef.current?.focus();
    return () => {
      previouslyFocusedElementRef.current?.focus();
    };
  }, [isCartModalOpen]);

  if (!isCartModalOpen) return null;

  const succursale = selectedSuccursaleId ? getSuccursaleById(selectedSuccursaleId) : undefined;
  const canSend = lines.length > 0 && Boolean(succursale);

  const handleSend = () => {
    if (!succursale) return;
    const message = formatOrderMessage(lines, succursale, { name, phone, deliveryLocation });
    window.open(`https://wa.me/${succursale.whatsappPhone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div
      ref={dialogRef}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label={t.cart.title}
      className="fixed inset-0 z-50 bg-background/95"
    >
      <button type="button" onClick={closeCartModal} aria-label={t.cart.close}>
        ×
      </button>
      <h2 className="font-clash">{t.cart.title}</h2>

      <fieldset>
        <legend className="font-plex-mono">{t.cart.chooseSuccursale}</legend>
        {succursales.map((s) => (
          <label key={s.id} className="font-satoshi block">
            <input
              type="radio"
              name="succursale"
              aria-label={s.name}
              checked={selectedSuccursaleId === s.id}
              onChange={() => setSuccursale(s.id)}
            />
            {s.name}
          </label>
        ))}
      </fieldset>

      {lines.length === 0 ? (
        <p className="font-satoshi">{t.cart.empty}</p>
      ) : (
        <ul>
          {lines.map((line) => {
            const item = getMenuItemById(line.itemId);
            if (!item) return null;
            return (
              <li key={`${line.itemId}-${line.variantLabel ?? "default"}`} className="font-satoshi">
                {item.name.fr}
                {line.variantLabel ? ` (${line.variantLabel})` : ""}
                <button
                  type="button"
                  aria-label={t.cart.decreaseQuantity}
                  onClick={() => updateQuantity(line.itemId, line.quantity - 1, line.variantLabel)}
                >
                  -
                </button>
                <span>{line.quantity}</span>
                <button
                  type="button"
                  aria-label={t.cart.increaseQuantity}
                  onClick={() => updateQuantity(line.itemId, line.quantity + 1, line.variantLabel)}
                >
                  +
                </button>
                <button
                  type="button"
                  aria-label={t.cart.removeFromCart}
                  onClick={() => removeItem(line.itemId, line.variantLabel)}
                >
                  {t.cart.removeFromCart}
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="font-plex-mono">
        {t.cart.total} : {totalPrice().toLocaleString("fr-FR")} FCFA
      </p>

      <label className="font-satoshi block">
        {t.cart.name}
        <input value={name} onChange={(event) => setName(event.target.value)} />
      </label>
      <label className="font-satoshi block">
        {t.cart.phone}
        <input value={phone} onChange={(event) => setPhone(event.target.value)} />
      </label>
      <label className="font-satoshi block">
        {t.cart.deliveryLocation}
        <input value={deliveryLocation} onChange={(event) => setDeliveryLocation(event.target.value)} />
      </label>

      <button type="button" onClick={handleSend} disabled={!canSend} className="text-accent-braise">
        {t.cart.send}
      </button>
      <button type="button" onClick={clearCart} disabled={lines.length === 0}>
        {t.cart.clear}
      </button>
    </div>
  );
}
