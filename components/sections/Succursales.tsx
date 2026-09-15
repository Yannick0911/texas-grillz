"use client";

import { succursales } from "@/lib/data/succursales";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { RevealHeading } from "@/components/ui/RevealHeading";

export function Succursales() {
  const { locale, t } = useLanguage();
  const { setSuccursale, openCartModal } = useCart();

  const handleOrderClick = (id: string) => {
    setSuccursale(id);
    openCartModal();
  };

  return (
    // min-h-screen: GrillToPlate's `position: sticky` image needs a full
    // viewport of scrollable distance after it releases to scroll fully out
    // of view. Succursales + Footer previously totaled less than one
    // viewport on common screen heights, stranding a slice of the sticky
    // image pinned at the top of the page's last screen.
    <section
      id="succursales"
      aria-label="Succursales"
      className="flex min-h-screen flex-col justify-center px-6 py-16"
    >
      <RevealHeading className="font-clash mb-6 text-2xl">
        {locale === "fr" ? "Nos 5 succursales à Abidjan" : "Our 5 locations in Abidjan"}
      </RevealHeading>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {succursales.map((succursale) => (
          <article
            key={succursale.id}
            aria-label={succursale.name}
            className="flex flex-col gap-2 rounded border border-border/80 hover:border-accent-braise/50 bg-gradient-to-br from-surface to-background-alt p-4 transition-colors"
          >
            <h3 className="font-clash text-lg">{succursale.name}</h3>
            <p className="font-satoshi text-sm">{succursale.ambiance[locale]}</p>
            <p className="font-plex-mono text-xs">{succursale.zonesCovered.join(", ")}</p>
            <button type="button" onClick={() => handleOrderClick(succursale.id)} className="text-accent-braise px-3 py-2">
              {t.cart.title}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
