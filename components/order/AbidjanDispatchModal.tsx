"use client";

import { useEffect, useRef, useState } from "react";
import { useCart } from "@/lib/cart/CartContext";
import { succursales, getSuccursaleById } from "@/lib/data/succursales";
import { getMenuItemById } from "@/lib/data/menu";
import { formatOrderMessage } from "@/lib/cart/formatOrderMessage";
import { telHref, waHref } from "@/lib/contact";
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
  const { t, locale } = useLanguage();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [deliveryLocation, setDeliveryLocation] = useState("");
  const [demoMessage, setDemoMessage] = useState<string | null>(null);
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
  const customerReady =
    name.trim() !== "" && telHref(phone) !== null && deliveryLocation.trim() !== "";
  const orderReady = lines.length > 0 && Boolean(succursale);
  const canSend = orderReady && customerReady;

  const handleSend = () => {
    if (!succursale || !canSend) return;
    const message = formatOrderMessage(lines, succursale, { name, phone, deliveryLocation });
    const href = waHref(succursale.whatsappPhone, message);
    if (href) {
      window.open(href, "_blank");
      return;
    }
    setDemoMessage(message);
  };

  const inputClassName = "mt-1 w-full rounded border border-border bg-background px-3 py-2 font-satoshi";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 p-4">
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t.cart.title}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded border border-border bg-surface p-6"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-clash text-xl">{t.cart.title}</h2>
          <button
            type="button"
            onClick={closeCartModal}
            aria-label={t.cart.close}
            className="px-2 py-1 text-2xl leading-none"
          >
            ×
          </button>
        </div>

        <fieldset className="mt-4">
          <legend className="font-plex-mono text-sm">{t.cart.chooseSuccursale}</legend>
          <div className="mt-2 space-y-2">
            {succursales.map((s) => (
              <label key={s.id} className="font-satoshi flex items-center gap-2">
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
          </div>
        </fieldset>

        {lines.length === 0 ? (
          <p className="font-satoshi mt-4">{t.cart.empty}</p>
        ) : (
          <ul className="mt-4 space-y-2">
            {lines.map((line) => {
              const item = getMenuItemById(line.itemId);
              if (!item) return null;
              return (
                <li
                  key={`${line.itemId}-${line.variantLabel ?? "default"}`}
                  className="font-satoshi flex flex-wrap items-center justify-between gap-2 border-b border-border pb-2"
                >
                  <span>
                    {item.name[locale]}
                    {line.variantLabel ? ` (${line.variantLabel})` : ""}
                  </span>
                  <span className="flex items-center gap-2">
                    <button
                      type="button"
                      aria-label={t.cart.decreaseQuantity}
                      onClick={() => updateQuantity(line.itemId, line.quantity - 1, line.variantLabel)}
                      className="px-2 py-1"
                    >
                      -
                    </button>
                    <span>{line.quantity}</span>
                    <button
                      type="button"
                      aria-label={t.cart.increaseQuantity}
                      onClick={() => updateQuantity(line.itemId, line.quantity + 1, line.variantLabel)}
                      className="px-2 py-1"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      aria-label={t.cart.removeFromCart}
                      onClick={() => removeItem(line.itemId, line.variantLabel)}
                      className="px-2 py-1 text-sm underline"
                    >
                      {t.cart.removeFromCart}
                    </button>
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <p className="font-plex-mono mt-4">
          {t.cart.total} : {totalPrice().toLocaleString("fr-FR")} FCFA
        </p>

        <div className="mt-4 space-y-3">
          <label className="font-satoshi block">
            {t.cart.name}
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={inputClassName}
            />
          </label>
          <label className="font-satoshi block">
            {t.cart.phone}
            <input
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              className={inputClassName}
            />
          </label>
          <label className="font-satoshi block">
            {t.cart.deliveryLocation}
            <input
              value={deliveryLocation}
              onChange={(event) => setDeliveryLocation(event.target.value)}
              className={inputClassName}
            />
          </label>
        </div>

        {orderReady && !customerReady && (
          <p className="font-satoshi mt-4 text-sm text-ink-muted">{t.cart.missingFields}</p>
        )}

        <div className="mt-6 flex flex-col gap-2">
          <button
            type="button"
            onClick={handleSend}
            disabled={!canSend}
            className="rounded border border-border px-3 py-2 text-accent-braise disabled:opacity-40"
          >
            {t.cart.send}
          </button>
          <button
            type="button"
            onClick={clearCart}
            disabled={lines.length === 0}
            className="px-3 py-2 text-sm underline disabled:opacity-40"
          >
            {t.cart.clear}
          </button>
        </div>

        {demoMessage && (
          <div role="status" className="mt-4 rounded border border-accent-braise/60 p-4">
            <p className="font-satoshi text-sm">{t.cart.demoWhatsapp}</p>
            <p className="font-plex-mono mt-3 text-xs uppercase tracking-wider text-ink-muted">
              {t.cart.demoMessageLabel}
            </p>
            <pre
              data-testid="demo-order-message"
              className="font-plex-mono mt-2 whitespace-pre-wrap break-words text-xs leading-relaxed"
            >
              {demoMessage}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
