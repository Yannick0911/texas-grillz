"use client";

import { useState } from "react";
import { menuItems, type MenuCategory, type MenuItem, type PriceVariant } from "@/lib/data/menu";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { RevealHeading } from "@/components/ui/RevealHeading";

const CATEGORY_ORDER: MenuCategory[] = ["grillades", "burgers", "accompagnements", "sauces", "boissons"];

const CATEGORY_LABELS: Record<MenuCategory, { fr: string; en: string }> = {
  grillades: { fr: "Grillades & Barbecue", en: "Grill & Barbecue" },
  burgers: { fr: "Burgers Texas Gourmet", en: "Texas Gourmet Burgers" },
  accompagnements: { fr: "Accompagnements", en: "Sides" },
  sauces: { fr: "Sauces Maison", en: "House Sauces" },
  boissons: { fr: "Boissons", en: "Drinks" },
};

function formatPrice(price: MenuItem["price"], locale: "fr" | "en"): string {
  if (price === undefined) return "";
  if (typeof price === "number") return `${price.toLocaleString("fr-FR")} FCFA`;
  return price.map((variant: PriceVariant) => `${variant.label[locale]} : ${variant.price.toLocaleString("fr-FR")} FCFA`).join(" / ");
}

function MenuItemCard({ item }: { item: MenuItem }) {
  const { locale, t } = useLanguage();
  const { addItem } = useCart();
  const variants = Array.isArray(item.price) ? item.price : null;
  const [selectedVariant, setSelectedVariant] = useState<string | undefined>(variants?.[0]?.label.fr);

  const cardClassName = item.image
    ? "flex flex-col gap-2 rounded border border-border bg-surface p-4"
    : "flex flex-col gap-2 rounded border border-border/80 hover:border-accent-braise/50 bg-gradient-to-br from-surface to-background-alt p-4 transition-colors";

  return (
    <article aria-label={item.name[locale]} className={cardClassName}>
      {item.image ? (
        <img src={item.image} alt={item.name[locale]} className="h-48 w-full rounded object-cover" />
      ) : null}
      <h3 className="font-clash text-lg">{item.name[locale]}</h3>
      <p className="font-satoshi text-sm">{item.description[locale]}</p>
      {item.price !== undefined ? (
        <>
          <p className="font-plex-mono">{formatPrice(item.price, locale)}</p>
          {variants ? (
            <select
              value={selectedVariant}
              onChange={(event) => setSelectedVariant(event.target.value)}
              aria-label="Choisir une portion"
              className="px-3 py-2"
            >
              {variants.map((variant) => (
                <option key={variant.label.fr} value={variant.label.fr}>
                  {variant.label[locale]}
                </option>
              ))}
            </select>
          ) : null}
          <button type="button" onClick={() => addItem(item.id, selectedVariant)} className="text-accent-braise px-3 py-2">
            {t.cart.addToCart}
          </button>
        </>
      ) : null}
    </article>
  );
}

export function Catalogue() {
  const { locale } = useLanguage();

  return (
    <section id="catalogue" aria-label="Catalogue" className="px-6 py-16">
      {CATEGORY_ORDER.map((category) => (
        <div key={category} className="mb-12">
          <RevealHeading className="font-clash mb-4 text-2xl">{CATEGORY_LABELS[category][locale]}</RevealHeading>
          <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {menuItems
              .filter((item) => item.category === category)
              .map((item) => (
                <MenuItemCard key={item.id} item={item} />
              ))}
          </div>
        </div>
      ))}
    </section>
  );
}
