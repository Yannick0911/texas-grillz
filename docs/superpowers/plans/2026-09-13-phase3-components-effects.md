# Texas Grillz Phase 3 - Composants, Panier WhatsApp, Catalogue, 3 Effets - Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Texas Grillz V1 site on top of the already-processed assets: data layer (menu + succursales), FR/EN i18n, a WhatsApp order dispatch flow with a dynamic cart, the full page composition, and the 3 scroll-driven visual effects (burger explosion canvas scrub, braise video masked into the H1, grill→plate crossfade).

**Architecture:** Plain React Context for global state (no external state library - `LanguageContext` for i18n, `CartContext` for the cart/dispatch-modal open state), a typed data layer under `lib/data/`, GSAP + `@gsap/react`'s `useGSAP` hook driving all three ScrollTrigger-based effects through the same pattern (proxy object / tween + `scrub`), and a component tree under `components/` split by responsibility (layout, sections, order, ui).

**Tech Stack:** Next.js 16.3.5 (App Router), React 19.2.8, TypeScript (strict), Tailwind CSS v4, GSAP + `@gsap/react`, Vitest + React Testing Library, Fontshare CDN (Clash Display, Satoshi) + `next/font/google` (Space Grotesque, IBM Plex Mono).

**Spec:** `docs/superpowers/specs/2026-09-13-phase3-components-effects-design.md`

## Global Constraints

- Next.js version stays `16.3.5`, React `19.2.8` - do not add other UI/animation/state libraries beyond GSAP + `@gsap/react` (no Redux/Zustand/Framer Motion/etc.).
- Path alias `@/*` → repo root is already configured in `tsconfig.json` - use it in all new imports (`@/lib/...`, `@/components/...`).
- Aucune intégration de paiement réel (Wave/Orange/MTN/Djamo) - le message WhatsApp peut *mentionner* "Mobile Money à la livraison" comme texte informatif uniquement.
- Numéros WhatsApp = `PHONE_PLACEHOLDER` (exporté depuis `lib/data/succursales.ts`) pour les 5 succursales - jamais un numéro inventé.
- Palette 60-30-10 (exacte, depuis `docs/blueprint.md`) :
  - Dominante (60%) : `#0B0B0C` (Noir Charbon), `#141312` (Bois Fumé).
  - Secondaire (30%) : `#1E1C1A` (Acier Brossé), `#2D2926` (Grille Inox).
  - Accent (10%, réservé aux CTA/prix/curseur) : `#FF4500` (Orange Braise), `#E65100` (Or Brûlé).
- Typographie : Clash Display (titres H1/H2, via Fontshare CDN), Satoshi (texte courant, via Fontshare CDN), Space Grotesque (sous-titres/badges, via `next/font/google`, déjà en place), IBM Plex Mono (UI/menu/prix, via `next/font/google`).
- **Aucun emoji Unicode dans l'UI du site** (icônes vectorielles uniquement) - cette règle ne s'applique **pas** au texte du message WhatsApp généré par `formatOrderMessage`, qui reprend volontairement le template exact de `docs/blueprint.md` section 5 (avec ses emojis 🔥👤📞📍📋💰💳⚡) car c'est un message externe envoyé sur WhatsApp, pas un élément d'UI du site.
- `prefers-reduced-motion: reduce` désactive le scrub/scrub-crossfade des 3 effets (états statiques de repli) - pas d'exception.
- Chaque `alt` d'image doit être descriptif (pas de `alt=""` sauf sur les visuels strictement décoratifs déjà couverts par un texte adjacent).
- Aucun `git push`.

---

## Task 1: Test tooling setup (Vitest + React Testing Library)

**Files:**
- Modify: `package.json`
- Create: `vitest.config.ts`
- Create: `vitest.setup.ts`

**Interfaces:**
- Produces: `npm run test` (runs Vitest once, `passWithNoTests: true` so this task is verifiable before any test file exists), `npm run test:watch`, `npm run typecheck`.
- Produces: a global `window.matchMedia` stub in `vitest.setup.ts` that every later component test relies on (default `matches: false`, overridable per test via `vi.spyOn(window, "matchMedia")`).

- [ ] **Step 1: Install dependencies**

Every `npm`/`node` command in this plan must load `nvm` first (this shell is zsh and doesn't source `.bashrc`, where `nvm` is initialized) - prefix every install/run command exactly like this:

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm install --save-dev vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event jsdom @vitejs/plugin-react
npm install gsap @gsap/react
```

- [ ] **Step 2: Create `vitest.config.ts`**

```ts
import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import path from "path";

export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./vitest.setup.ts"],
    globals: true,
    passWithNoTests: true,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "."),
    },
  },
});
```

- [ ] **Step 3: Create `vitest.setup.ts`**

```ts
import "@testing-library/jest-dom/vitest";

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  }),
});
```

- [ ] **Step 4: Add scripts to `package.json`**

Add to the `"scripts"` object (keep existing `dev`/`build`/`start`/`lint`):

```json
"test": "vitest run",
"test:watch": "vitest",
"typecheck": "tsc --noEmit"
```

- [ ] **Step 5: Verify the tooling runs clean**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test
npm run typecheck
```

Expected: `npm run test` passes with "No test files found" (exit code 0, thanks to `passWithNoTests`); `npm run typecheck` passes with no errors.

- [ ] **Step 6: Commit**

```bash
git add package.json package-lock.json vitest.config.ts vitest.setup.ts
git commit -m "chore: ajoute Vitest + React Testing Library et GSAP"
```

---

## Task 2: i18n dictionary and language context

**Files:**
- Create: `lib/i18n/dictionary.ts`
- Create: `lib/i18n/LanguageContext.tsx`
- Test: `lib/i18n/LanguageContext.test.tsx`

**Interfaces:**
- Produces: `type Locale = "fr" | "en"`, `dictionary: Record<Locale, Dictionary>`, `type Dictionary`, `LanguageProvider({children}: {children: ReactNode})`, `useLanguage(): { locale: Locale; t: Dictionary; toggleLocale: () => void }`.

- [ ] **Step 1: Write `lib/i18n/dictionary.ts`**

```ts
export type Locale = "fr" | "en";

export const dictionary = {
  fr: {
    nav: { menu: "Menu", succursales: "Succursales", cart: "Panier" },
    hero: {
      tagline:
        "L'excellence du grill gourmet, servie dans 5 succursales à Abidjan.",
      cta: "Voir le menu",
    },
    cart: {
      title: "Votre commande",
      empty: "Votre panier est vide.",
      chooseSuccursale: "Choisissez une succursale",
      name: "Nom",
      phone: "Téléphone",
      deliveryLocation: "Lieu de livraison",
      total: "Total",
      send: "Transmettre la commande via WhatsApp",
      clear: "Vider le panier",
      close: "Fermer",
      addToCart: "Ajouter au panier",
      decreaseQuantity: "Diminuer la quantité",
      increaseQuantity: "Augmenter la quantité",
      removeFromCart: "Retirer du panier",
    },
    languageToggle: { label: "EN" },
  },
  en: {
    nav: { menu: "Menu", succursales: "Locations", cart: "Cart" },
    hero: {
      tagline: "Gourmet grill excellence, served across 5 locations in Abidjan.",
      cta: "View the menu",
    },
    cart: {
      title: "Your order",
      empty: "Your cart is empty.",
      chooseSuccursale: "Choose a location",
      name: "Name",
      phone: "Phone",
      deliveryLocation: "Delivery location",
      total: "Total",
      send: "Send order via WhatsApp",
      clear: "Clear cart",
      close: "Close",
      addToCart: "Add to cart",
      decreaseQuantity: "Decrease quantity",
      increaseQuantity: "Increase quantity",
      removeFromCart: "Remove from cart",
    },
    languageToggle: { label: "FR" },
  },
} as const;

export type Dictionary = (typeof dictionary)["fr"];
```

- [ ] **Step 2: Write the failing test `lib/i18n/LanguageContext.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider, useLanguage } from "./LanguageContext";

function Probe() {
  const { locale, t, toggleLocale } = useLanguage();
  return (
    <div>
      <span data-testid="locale">{locale}</span>
      <span data-testid="cta">{t.hero.cta}</span>
      <button onClick={toggleLocale}>toggle</button>
    </div>
  );
}

describe("LanguageContext", () => {
  it("defaults to fr and toggles to en", () => {
    render(
      <LanguageProvider>
        <Probe />
      </LanguageProvider>
    );
    expect(screen.getByTestId("locale")).toHaveTextContent("fr");
    expect(screen.getByTestId("cta")).toHaveTextContent("Voir le menu");

    fireEvent.click(screen.getByText("toggle"));

    expect(screen.getByTestId("locale")).toHaveTextContent("en");
    expect(screen.getByTestId("cta")).toHaveTextContent("View the menu");
  });

  it("throws when useLanguage is used outside the provider", () => {
    const Broken = () => {
      useLanguage();
      return null;
    };
    expect(() => render(<Broken />)).toThrow(
      "useLanguage must be used within LanguageProvider"
    );
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/i18n/LanguageContext.test.tsx
```

Expected: FAIL - `./LanguageContext` cannot be resolved (file doesn't exist yet).

- [ ] **Step 4: Write `lib/i18n/LanguageContext.tsx`**

```tsx
"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { dictionary, type Dictionary, type Locale } from "./dictionary";

interface LanguageContextValue {
  locale: Locale;
  t: Dictionary;
  toggleLocale: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>("fr");
  const toggleLocale = () =>
    setLocale((previous) => (previous === "fr" ? "en" : "fr"));

  return (
    <LanguageContext.Provider value={{ locale, t: dictionary[locale], toggleLocale }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within LanguageProvider");
  }
  return context;
}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/i18n/LanguageContext.test.tsx
```

Expected: PASS (2 tests).

- [ ] **Step 6: Commit**

```bash
git add lib/i18n/dictionary.ts lib/i18n/LanguageContext.tsx lib/i18n/LanguageContext.test.tsx
git commit -m "feat: ajoute le dictionnaire FR/EN et le contexte de langue"
```

---

## Task 3: Menu data layer

**Files:**
- Create: `lib/data/menu.ts`
- Test: `lib/data/menu.test.ts`

**Interfaces:**
- Produces: `type MenuCategory`, `interface PriceVariant { label: {fr,en}; price: number }`, `interface MenuItem { id; category; name:{fr,en}; description:{fr,en}; price?: number | PriceVariant[]; image?: string }`, `menuItems: MenuItem[]`, `getMenuItemsByCategory(category): MenuItem[]`, `getMenuItemById(id): MenuItem | undefined`, `getBasePrice(item): number`.

- [ ] **Step 1: Write the failing test `lib/data/menu.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import {
  menuItems,
  getMenuItemsByCategory,
  getMenuItemById,
  getBasePrice,
  type MenuCategory,
} from "./menu";

const CATEGORIES: MenuCategory[] = [
  "grillades",
  "burgers",
  "accompagnements",
  "sauces",
  "boissons",
];

describe("menu data", () => {
  it("has at least one item per category", () => {
    for (const category of CATEGORIES) {
      expect(getMenuItemsByCategory(category).length).toBeGreaterThan(0);
    }
  });

  it("has every item with required bilingual fields", () => {
    for (const item of menuItems) {
      expect(item.name.fr).toBeTruthy();
      expect(item.name.en).toBeTruthy();
      expect(item.description.fr).toBeTruthy();
      expect(item.description.en).toBeTruthy();
    }
  });

  it("exposes exactly the 3 hero-photo items with matching public/images/menu paths", () => {
    const withImages = menuItems.filter((item) => item.image);
    const paths = withImages.map((item) => item.image).sort();
    expect(paths).toEqual(
      [
        "/images/menu/poulet-braise.jpg",
        "/images/menu/smokey-bbq-ribs.jpg",
        "/images/menu/texas-monster-burger.jpg",
      ].sort()
    );
  });

  it("finds an item by id", () => {
    expect(getMenuItemById("texas-monster-burger")?.name.fr).toBe(
      "Texas Monster Burger (Le Hit 3D)"
    );
    expect(getMenuItemById("does-not-exist")).toBeUndefined();
  });

  it("resolves the base price for simple and variant prices, and 0 for priceless items", () => {
    expect(getBasePrice(getMenuItemById("texas-monster-burger")!)).toBe(6500);
    expect(getBasePrice(getMenuItemById("poulet-braise-texas")!)).toBe(3500);
    expect(getBasePrice(getMenuItemById("sauce-bbq-texas")!)).toBe(0);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/data/menu.test.ts
```

Expected: FAIL - `./menu` cannot be resolved.

- [ ] **Step 3: Write `lib/data/menu.ts`**

```ts
export type MenuCategory =
  | "grillades"
  | "burgers"
  | "accompagnements"
  | "sauces"
  | "boissons";

export interface PriceVariant {
  label: { fr: string; en: string };
  price: number;
}

export interface MenuItem {
  id: string;
  category: MenuCategory;
  name: { fr: string; en: string };
  description: { fr: string; en: string };
  /** undefined for items with no standalone price (e.g. sauces) - not addable to the cart. */
  price?: number | PriceVariant[];
  /** Only set for the 3 hero-photo dishes; path under /public. */
  image?: string;
}

export const menuItems: MenuItem[] = [
  {
    id: "poulet-braise-texas",
    category: "grillades",
    name: { fr: "Poulet Braisé Texas (Demi / Entier)", en: "Texas Braised Chicken (Half / Whole)" },
    description: {
      fr: "Poulet fermier mariné 24h aux épices fumées Texas, grillé à la flamme vive. Peau croustillante, chair juteuse.",
      en: "Free-range chicken marinated 24h in smoked Texas spices, grilled over live flame. Crispy skin, juicy meat.",
    },
    price: [
      { label: { fr: "Demi", en: "Half" }, price: 3500 },
      { label: { fr: "Entier", en: "Whole" }, price: 6500 },
    ],
    image: "/images/menu/poulet-braise.jpg",
  },
  {
    id: "travers-porc-fume",
    category: "grillades",
    name: { fr: "Travers de Porc Fumé (Pork Ribs BBQ)", en: "Smoked Pork Ribs (BBQ)" },
    description: {
      fr: "Ribs cuits à basse température, caramélisés à la sauce barbecue miel-piment.",
      en: "Low-and-slow cooked ribs, caramelized in honey-chili barbecue sauce.",
    },
    price: 7500,
    image: "/images/menu/smokey-bbq-ribs.jpg",
  },
  {
    id: "cotelettes-agneau",
    category: "grillades",
    name: { fr: "Côtelettes d'Agneau Braisées (4 pièces)", en: "Braised Lamb Chops (4 pieces)" },
    description: {
      fr: "Côtelettes d'agneau fraîches, marinées au thym sauvage et ail écrasé, saisies à la braise.",
      en: "Fresh lamb chops, marinated in wild thyme and crushed garlic, seared over embers.",
    },
    price: 8000,
  },
  {
    id: "poisson-capitaine-braise",
    category: "grillades",
    name: { fr: "Poisson Capitaine Braisé (Portion / Familiale)", en: "Braised Capitaine Fish (Single / Family)" },
    description: {
      fr: "Capitaine frais de la lagune, incisé et garni de condiments frais, braisé au charbon de bois.",
      en: "Fresh lagoon capitaine fish, scored and topped with fresh condiments, braised over charcoal.",
    },
    price: [
      { label: { fr: "Portion individuelle", en: "Single portion" }, price: 6000 },
      { label: { fr: "Familiale", en: "Family portion" }, price: 11000 },
    ],
  },
  {
    id: "brochettes-boeuf",
    category: "grillades",
    name: { fr: "Brochettes Géantes de Bœuf (3 pièces)", en: "Giant Beef Skewers (3 pieces)" },
    description: {
      fr: "Filet de bœuf tendre interfolié de poivrons et oignons doux, grillé à la perfection.",
      en: "Tender beef fillet layered with peppers and sweet onions, grilled to perfection.",
    },
    price: 4500,
  },
  {
    id: "texas-monster-burger",
    category: "burgers",
    name: { fr: "Texas Monster Burger (Le Hit 3D)", en: "Texas Monster Burger (The 3D Hit)" },
    description: {
      fr: "Double steak de bœuf braisé 180g, cheddar fondu coulant, bacon croustillant, oignons caramélisés, sauce barbecue fumée maison.",
      en: "Double 180g braised beef steak, melted cheddar, crispy bacon, caramelized onions, house smoked BBQ sauce.",
    },
    price: 6500,
    image: "/images/menu/texas-monster-burger.jpg",
  },
  {
    id: "smokey-bbq-cheese-burger",
    category: "burgers",
    name: { fr: "Smokey BBQ Cheese Burger", en: "Smokey BBQ Cheese Burger" },
    description: {
      fr: "Steak haché braisé, double cheddar, cornichons maison, sauce burger crémeuse.",
      en: "Braised beef patty, double cheddar, house pickles, creamy burger sauce.",
    },
    price: 4500,
  },
  {
    id: "chicken-braise-burger",
    category: "burgers",
    name: { fr: "Chicken Braisé Burger", en: "Braised Chicken Burger" },
    description: {
      fr: "Filet de poulet mariné grillé sur la braise, salade coleslaw croquante, sauce miel-moutarde.",
      en: "Marinated chicken fillet grilled over embers, crunchy coleslaw, honey-mustard sauce.",
    },
    price: 4000,
  },
  {
    id: "alloco",
    category: "accompagnements",
    name: { fr: "Alloco Banane Mûre Dorée", en: "Golden Fried Ripe Plantain (Alloco)" },
    description: {
      fr: "Bananes plantains mûres frites à l'huile fraîche.",
      en: "Ripe plantains fried in fresh oil.",
    },
    price: 1500,
  },
  {
    id: "attieke",
    category: "accompagnements",
    name: { fr: "Attiéké Traditionnel Premium", en: "Premium Traditional Attiéké" },
    description: {
      fr: "Semoule de manioc cuite à la vapeur, légèrement acidulée.",
      en: "Steamed cassava semolina, lightly tangy.",
    },
    price: 1000,
  },
  {
    id: "frites-maison",
    category: "accompagnements",
    name: { fr: "Frites Maison Croustillantes", en: "Crispy House Fries" },
    description: {
      fr: "Pommes de terre fraîches découpées façon bistrot.",
      en: "Fresh potatoes cut bistro-style.",
    },
    price: 1500,
  },
  {
    id: "frites-patate-douce",
    category: "accompagnements",
    name: { fr: "Frites de Patate Douce", en: "Sweet Potato Fries" },
    description: {
      fr: "Patates douces locales frites, saupoudrées de sel de mer.",
      en: "Local sweet potatoes fried, sprinkled with sea salt.",
    },
    price: 2000,
  },
  {
    id: "riz-gras",
    category: "accompagnements",
    name: { fr: "Riz Gras Cuisiné aux Épices Texas", en: "Riz Gras Cooked in Texas Spices" },
    description: {
      fr: "Riz parfumé mijoté dans le jus de cuisson des viandes.",
      en: "Fragrant rice simmered in the meat cooking juices.",
    },
    price: 1500,
  },
  {
    id: "sauce-piment-vert",
    category: "sauces",
    name: { fr: "Sauce Piment Vert Braise", en: "Green Chili Braise Sauce" },
    description: {
      fr: "Piment vert, ail, gingembre – Niveau Intense.",
      en: "Green chili, garlic, ginger – Intense heat level.",
    },
  },
  {
    id: "sauce-bbq-texas",
    category: "sauces",
    name: { fr: "Sauce BBQ Texas Originale", en: "Original Texas BBQ Sauce" },
    description: {
      fr: "Douce, fumée et légèrement sucrée.",
      en: "Mild, smoky and lightly sweet.",
    },
  },
  {
    id: "sauce-mayo-epicee",
    category: "sauces",
    name: { fr: "Sauce Mayonnaise Épicée / Sauce Ail-Herbes", en: "Spicy Mayo / Garlic-Herb Sauce" },
    description: {
      fr: "Onctueuse et fraîche.",
      en: "Creamy and fresh.",
    },
  },
  {
    id: "jus-naturels",
    category: "boissons",
    name: { fr: "Jus Naturels Ivoiriens (50cl)", en: "Natural Ivorian Juices (50cl)" },
    description: {
      fr: "Bissap rouge à la menthe, Gnamankoudji (Gingembre frais), Jus de Bouye (Pain de singe/Baobab).",
      en: "Minted red bissap, Gnamankoudji (fresh ginger), Bouye juice (baobab fruit).",
    },
    price: 1000,
  },
  {
    id: "sodas",
    category: "boissons",
    name: { fr: "Sodas (33cl)", en: "Sodas (33cl)" },
    description: {
      fr: "Coca-Cola, Fanta Orange, Sprite, Schweppes Tonic.",
      en: "Coca-Cola, Fanta Orange, Sprite, Schweppes Tonic.",
    },
    price: 1000,
  },
  {
    id: "eau-minerale",
    category: "boissons",
    name: { fr: "Eau Minérale Awa (1.5L)", en: "Awa Mineral Water (1.5L)" },
    description: {
      fr: "Eau Minérale Awa (1.5L).",
      en: "Awa mineral water (1.5L).",
    },
    price: 1000,
  },
  {
    id: "bieres",
    category: "boissons",
    name: { fr: "Bières Locales & Importées (33cl)", en: "Local & Imported Beers (33cl)" },
    description: {
      fr: "Bock Solibra, Heineken, Desperados.",
      en: "Bock Solibra, Heineken, Desperados.",
    },
    price: 1500,
  },
];

export function getMenuItemsByCategory(category: MenuCategory): MenuItem[] {
  return menuItems.filter((item) => item.category === category);
}

export function getMenuItemById(id: string): MenuItem | undefined {
  return menuItems.find((item) => item.id === id);
}

export function getBasePrice(item: MenuItem): number {
  if (item.price === undefined) return 0;
  return typeof item.price === "number" ? item.price : item.price[0].price;
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/data/menu.test.ts
```

Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/data/menu.ts lib/data/menu.test.ts
git commit -m "feat: ajoute le catalogue complet du menu (5 catégories, bilingue)"
```

---

## Task 4: Succursales data layer

**Files:**
- Create: `lib/data/succursales.ts`
- Test: `lib/data/succursales.test.ts`

**Interfaces:**
- Produces: `PHONE_PLACEHOLDER: string`, `interface Succursale { id; name; zonesCovered: string[]; whatsappPhone: string; ambiance: {fr,en} }`, `succursales: Succursale[]`, `getSuccursaleById(id): Succursale | undefined`.

- [ ] **Step 1: Write the failing test `lib/data/succursales.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { succursales, getSuccursaleById, PHONE_PLACEHOLDER } from "./succursales";

describe("succursales data", () => {
  it("has exactly 5 succursales", () => {
    expect(succursales).toHaveLength(5);
  });

  it("every succursale has a name, at least one zone, and a placeholder phone", () => {
    for (const succursale of succursales) {
      expect(succursale.name).toBeTruthy();
      expect(succursale.zonesCovered.length).toBeGreaterThan(0);
      expect(succursale.whatsappPhone).toBe(PHONE_PLACEHOLDER);
      expect(succursale.ambiance.fr).toBeTruthy();
      expect(succursale.ambiance.en).toBeTruthy();
    }
  });

  it("finds a succursale by id", () => {
    expect(getSuccursaleById("zone-4")?.name).toBe("Zone 4 (Marcory)");
    expect(getSuccursaleById("does-not-exist")).toBeUndefined();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/data/succursales.test.ts
```

Expected: FAIL - `./succursales` cannot be resolved.

- [ ] **Step 3: Write `lib/data/succursales.ts`**

```ts
export const PHONE_PLACEHOLDER = "PHONE_PLACEHOLDER";

export interface Succursale {
  id: string;
  name: string;
  zonesCovered: string[];
  whatsappPhone: string;
  ambiance: { fr: string; en: string };
}

export const succursales: Succursale[] = [
  {
    id: "zone-4",
    name: "Zone 4 (Marcory)",
    zonesCovered: ["Bietry", "Zone 4C", "Treichville", "Koumassi"],
    whatsappPhone: PHONE_PLACEHOLDER,
    ambiance: {
      fr: "Steakhouse & Lounge, terrasse extérieure.",
      en: "Steakhouse & lounge, outdoor terrace.",
    },
  },
  {
    id: "riviera-jardin",
    name: "Riviera Jardin (Cocody)",
    zonesCovered: ["Riviera 1", "Riviera 2", "Riviera 3", "Riviera 4", "Palmeraie", "Faya", "M'Badon"],
    whatsappPhone: PHONE_PLACEHOLDER,
    ambiance: {
      fr: "Service Express & vente à emporter famille.",
      en: "Express service & family take-away.",
    },
  },
  {
    id: "deux-plateaux",
    name: "Deux-Plateaux (Cocody)",
    zonesCovered: ["Vallon", "Les Perles", "Aghien", "ENA", "Dansoman"],
    whatsappPhone: PHONE_PLACEHOLDER,
    ambiance: {
      fr: "Cadres, business lunches & livraisons bureau.",
      en: "Executives, business lunches & office delivery.",
    },
  },
  {
    id: "yopougon",
    name: "Yopougon",
    zonesCovered: ["Maroc", "Niangon", "Selmer", "Bel Air", "Toit Rouge"],
    whatsappPhone: PHONE_PLACEHOLDER,
    ambiance: {
      fr: "Ambiance braise festive & portions géantes.",
      en: "Festive grill atmosphere & giant portions.",
    },
  },
  {
    id: "cite-des-arts",
    name: "Cité des Arts (Cocody)",
    zonesCovered: ["Plateau", "Cité des Arts", "Mermoz", "Cocody Centre"],
    whatsappPhone: PHONE_PLACEHOLDER,
    ambiance: {
      fr: "Proximité étudiants, jeunes professionnels.",
      en: "Close to students & young professionals.",
    },
  },
];

export function getSuccursaleById(id: string): Succursale | undefined {
  return succursales.find((succursale) => succursale.id === id);
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/data/succursales.test.ts
```

Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/data/succursales.ts lib/data/succursales.test.ts
git commit -m "feat: ajoute les 5 succursales avec PHONE_PLACEHOLDER"
```

---

## Task 5: Cart context

**Files:**
- Create: `lib/cart/CartContext.tsx`
- Test: `lib/cart/CartContext.test.tsx`

**Interfaces:**
- Consumes: `getMenuItemById`, `type PriceVariant` from `@/lib/data/menu` (Task 3).
- Produces: `interface CartLine { itemId: string; variantLabel?: string; quantity: number }`, `CartProvider({children})`, `useCart(): { lines: CartLine[]; selectedSuccursaleId: string | null; isCartModalOpen: boolean; addItem(itemId, variantLabel?); removeItem(itemId, variantLabel?); updateQuantity(itemId, quantity, variantLabel?); clearCart(); setSuccursale(id); openCartModal(); closeCartModal(); totalPrice(): number; totalQuantity(): number }`.

- [ ] **Step 1: Write the failing test `lib/cart/CartContext.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CartProvider, useCart } from "./CartContext";

function Probe() {
  const cart = useCart();
  return (
    <div>
      <span data-testid="quantity">{cart.totalQuantity()}</span>
      <span data-testid="price">{cart.totalPrice()}</span>
      <span data-testid="modal-open">{String(cart.isCartModalOpen)}</span>
      <span data-testid="succursale">{cart.selectedSuccursaleId ?? "none"}</span>
      <button onClick={() => cart.addItem("texas-monster-burger")}>add-burger</button>
      <button onClick={() => cart.addItem("poulet-braise-texas", "Demi")}>add-poulet-demi</button>
      <button onClick={() => cart.updateQuantity("texas-monster-burger", 3)}>set-burger-3</button>
      <button onClick={() => cart.removeItem("texas-monster-burger")}>remove-burger</button>
      <button onClick={cart.clearCart}>clear</button>
      <button onClick={() => cart.setSuccursale("zone-4")}>select-zone-4</button>
      <button onClick={cart.openCartModal}>open</button>
      <button onClick={cart.closeCartModal}>close</button>
    </div>
  );
}

describe("CartContext", () => {
  it("starts empty and closed", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    expect(screen.getByTestId("quantity")).toHaveTextContent("0");
    expect(screen.getByTestId("modal-open")).toHaveTextContent("false");
    expect(screen.getByTestId("succursale")).toHaveTextContent("none");
  });

  it("adds items, sums quantity and price across distinct variants", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("add-poulet-demi"));

    expect(screen.getByTestId("quantity")).toHaveTextContent("3");
    expect(screen.getByTestId("price")).toHaveTextContent(String(6500 * 2 + 3500));
  });

  it("updates quantity, removes a line, and clears the cart", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("set-burger-3"));
    expect(screen.getByTestId("quantity")).toHaveTextContent("3");

    fireEvent.click(screen.getByText("remove-burger"));
    expect(screen.getByTestId("quantity")).toHaveTextContent("0");

    fireEvent.click(screen.getByText("add-burger"));
    fireEvent.click(screen.getByText("clear"));
    expect(screen.getByTestId("quantity")).toHaveTextContent("0");
  });

  it("selects a succursale and opens/closes the modal", () => {
    render(
      <CartProvider>
        <Probe />
      </CartProvider>
    );
    fireEvent.click(screen.getByText("select-zone-4"));
    expect(screen.getByTestId("succursale")).toHaveTextContent("zone-4");

    fireEvent.click(screen.getByText("open"));
    expect(screen.getByTestId("modal-open")).toHaveTextContent("true");

    fireEvent.click(screen.getByText("close"));
    expect(screen.getByTestId("modal-open")).toHaveTextContent("false");
  });

  it("throws when useCart is used outside the provider", () => {
    const Broken = () => {
      useCart();
      return null;
    };
    expect(() => render(<Broken />)).toThrow("useCart must be used within CartProvider");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/cart/CartContext.test.tsx
```

Expected: FAIL - `./CartContext` cannot be resolved.

- [ ] **Step 3: Write `lib/cart/CartContext.tsx`**

```tsx
"use client";

import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { getMenuItemById, type PriceVariant } from "@/lib/data/menu";

export interface CartLine {
  itemId: string;
  variantLabel?: string;
  quantity: number;
}

interface CartContextValue {
  lines: CartLine[];
  selectedSuccursaleId: string | null;
  isCartModalOpen: boolean;
  addItem: (itemId: string, variantLabel?: string) => void;
  removeItem: (itemId: string, variantLabel?: string) => void;
  updateQuantity: (itemId: string, quantity: number, variantLabel?: string) => void;
  clearCart: () => void;
  setSuccursale: (id: string) => void;
  openCartModal: () => void;
  closeCartModal: () => void;
  totalPrice: () => number;
  totalQuantity: () => number;
}

const CartContext = createContext<CartContextValue | null>(null);

function isSameLine(line: CartLine, itemId: string, variantLabel?: string): boolean {
  return line.itemId === itemId && line.variantLabel === variantLabel;
}

function unitPriceOf(itemId: string, variantLabel?: string): number {
  const item = getMenuItemById(itemId);
  if (!item || item.price === undefined) return 0;
  if (typeof item.price === "number") return item.price;
  const variant = (item.price as PriceVariant[]).find((v) => v.label.fr === variantLabel);
  return variant?.price ?? 0;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [selectedSuccursaleId, setSelectedSuccursaleId] = useState<string | null>(null);
  const [isCartModalOpen, setIsCartModalOpen] = useState(false);

  const addItem = (itemId: string, variantLabel?: string) => {
    setLines((previous) => {
      const existing = previous.find((line) => isSameLine(line, itemId, variantLabel));
      if (existing) {
        return previous.map((line) =>
          isSameLine(line, itemId, variantLabel) ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...previous, { itemId, variantLabel, quantity: 1 }];
    });
  };

  const removeItem = (itemId: string, variantLabel?: string) => {
    setLines((previous) => previous.filter((line) => !isSameLine(line, itemId, variantLabel)));
  };

  const updateQuantity = (itemId: string, quantity: number, variantLabel?: string) => {
    setLines((previous) => {
      if (quantity <= 0) {
        return previous.filter((line) => !isSameLine(line, itemId, variantLabel));
      }
      return previous.map((line) =>
        isSameLine(line, itemId, variantLabel) ? { ...line, quantity } : line
      );
    });
  };

  const clearCart = () => setLines([]);
  const setSuccursale = (id: string) => setSelectedSuccursaleId(id);
  const openCartModal = () => setIsCartModalOpen(true);
  const closeCartModal = () => setIsCartModalOpen(false);

  const totalPrice = () =>
    lines.reduce((sum, line) => sum + unitPriceOf(line.itemId, line.variantLabel) * line.quantity, 0);

  const totalQuantity = () => lines.reduce((sum, line) => sum + line.quantity, 0);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      selectedSuccursaleId,
      isCartModalOpen,
      addItem,
      removeItem,
      updateQuantity,
      clearCart,
      setSuccursale,
      openCartModal,
      closeCartModal,
      totalPrice,
      totalQuantity,
    }),
    [lines, selectedSuccursaleId, isCartModalOpen]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/cart/CartContext.test.tsx
```

Expected: PASS (5 tests).

- [ ] **Step 5: Commit**

```bash
git add lib/cart/CartContext.tsx lib/cart/CartContext.test.tsx
git commit -m "feat: ajoute le contexte panier (lignes, succursale, modal)"
```

---

## Task 6: WhatsApp order message formatting

**Files:**
- Create: `lib/cart/formatOrderMessage.ts`
- Test: `lib/cart/formatOrderMessage.test.ts`

**Interfaces:**
- Consumes: `type CartLine` from `@/lib/cart/CartContext` (Task 5); `getMenuItemById`, `type PriceVariant` from `@/lib/data/menu` (Task 3); `type Succursale` from `@/lib/data/succursales` (Task 4).
- Produces: `interface CustomerInfo { name: string; phone: string; deliveryLocation: string }`, `formatOrderMessage(lines: CartLine[], succursale: Succursale, customer: CustomerInfo): string`.

- [ ] **Step 1: Write the failing test `lib/cart/formatOrderMessage.test.ts`**

```ts
import { describe, expect, it } from "vitest";
import { formatOrderMessage } from "./formatOrderMessage";
import type { CartLine } from "./CartContext";
import type { Succursale } from "@/lib/data/succursales";
import { PHONE_PLACEHOLDER } from "@/lib/data/succursales";

const succursale: Succursale = {
  id: "riviera-jardin",
  name: "Riviera Jardin (Cocody)",
  zonesCovered: ["Riviera 1"],
  whatsappPhone: PHONE_PLACEHOLDER,
  ambiance: { fr: "Test", en: "Test" },
};

describe("formatOrderMessage", () => {
  it("includes the succursale name, itemized lines, and total", () => {
    const lines: CartLine[] = [
      { itemId: "texas-monster-burger", quantity: 1 },
      { itemId: "poulet-braise-texas", variantLabel: "Demi", quantity: 2 },
    ];
    const message = formatOrderMessage(lines, succursale, {
      name: "Awa",
      phone: "0700000000",
      deliveryLocation: "Riviera 3, Synthèse",
    });

    expect(message).toContain("RIVIERA JARDIN (COCODY)");
    expect(message).toContain("Awa");
    expect(message).toContain("0700000000");
    expect(message).toContain("Riviera 3, Synthèse");
    expect(message).toContain("1x Texas Monster Burger (Le Hit 3D) (6 500 FCFA)");
    expect(message).toContain("2x Poulet Braisé Texas (Demi / Entier) (Demi) (7 000 FCFA)");
    expect(message).toContain("13 500 FCFA");
  });

  it("falls back to a placeholder-free notice when customer fields are empty", () => {
    const message = formatOrderMessage(
      [{ itemId: "texas-monster-burger", quantity: 1 }],
      succursale,
      { name: "", phone: "", deliveryLocation: "" }
    );

    expect(message).not.toContain("[Nom du Client]");
    expect(message).not.toContain("[Numéro]");
    expect(message.match(/Non renseigné/g)?.length).toBe(3);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/cart/formatOrderMessage.test.ts
```

Expected: FAIL - `./formatOrderMessage` cannot be resolved.

- [ ] **Step 3: Write `lib/cart/formatOrderMessage.ts`**

```ts
import { getMenuItemById, type PriceVariant } from "@/lib/data/menu";
import type { Succursale } from "@/lib/data/succursales";
import type { CartLine } from "./CartContext";

export interface CustomerInfo {
  name: string;
  phone: string;
  deliveryLocation: string;
}

const NOT_PROVIDED = "Non renseigné - à préciser sur WhatsApp";

function unitPriceOf(itemId: string, variantLabel?: string): number {
  const item = getMenuItemById(itemId);
  if (!item || item.price === undefined) return 0;
  if (typeof item.price === "number") return item.price;
  const variant = (item.price as PriceVariant[]).find((v) => v.label.fr === variantLabel);
  return variant?.price ?? 0;
}

function formatFcfa(amount: number): string {
  return `${amount.toLocaleString("fr-FR")} FCFA`;
}

export function formatOrderMessage(
  lines: CartLine[],
  succursale: Succursale,
  customer: CustomerInfo
): string {
  const itemsText = lines
    .map((line) => {
      const item = getMenuItemById(line.itemId);
      const name = item ? item.name.fr : line.itemId;
      const variant = line.variantLabel ? ` (${line.variantLabel})` : "";
      const unitPrice = unitPriceOf(line.itemId, line.variantLabel);
      return `• ${line.quantity}x ${name}${variant} (${formatFcfa(unitPrice * line.quantity)})`;
    })
    .join("\n");

  const total = lines.reduce(
    (sum, line) => sum + unitPriceOf(line.itemId, line.variantLabel) * line.quantity,
    0
  );

  return [
    `🔥 *NOUVELLE COMMANDE TEXAS GRILLZ - SUCCURSALE ${succursale.name.toUpperCase()}* 🔥`,
    "----------------------------------------",
    `👤 *Client* : ${customer.name || NOT_PROVIDED}`,
    `📞 *Téléphone* : ${customer.phone || NOT_PROVIDED}`,
    `📍 *Lieu de livraison* : ${customer.deliveryLocation || NOT_PROVIDED}`,
    "",
    "📋 *RÉCAPITULATIF DU PANIER* :",
    itemsText,
    "",
    `💰 *TOTAL COMMANDE* : ${formatFcfa(total)}`,
    "💳 *Mode de Règlement* : Wave / Mobile Money à la livraison",
    "----------------------------------------",
    "⚡ *Commande transmise depuis le site officiel Texas GrillZ*",
  ].join("\n");
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- lib/cart/formatOrderMessage.test.ts
```

Expected: PASS (2 tests). If the FCFA thousands separator doesn't match (`toLocaleString("fr-FR")` can render a narrow no-break space, ` `, instead of a plain space depending on the Node ICU data) - adjust the two assertions with the exact separator Node actually printed (inspect the failure diff), don't change the implementation to work around it.

- [ ] **Step 5: Commit**

```bash
git add lib/cart/formatOrderMessage.ts lib/cart/formatOrderMessage.test.ts
git commit -m "feat: ajoute le formatage du message de commande WhatsApp"
```

---

## Task 7: Logo component

**Files:**
- Create: `components/Logo.tsx`
- Test: `components/Logo.test.tsx`

**Interfaces:**
- Produces: `Logo({ className? }: { className?: string })`.

- [ ] **Step 1: Write the failing test `components/Logo.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Logo } from "./Logo";

describe("Logo", () => {
  it("renders the Texas Grillz wordmark", () => {
    render(<Logo />);
    expect(screen.getByText(/TEXAS/)).toBeInTheDocument();
    expect(screen.getByText(/GRILLZ/)).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/Logo.test.tsx
```

Expected: FAIL - `./Logo` cannot be resolved.

- [ ] **Step 3: Write `components/Logo.tsx`**

```tsx
interface LogoProps {
  className?: string;
}

export function Logo({ className }: LogoProps) {
  return (
    <span className={`font-clash text-2xl font-semibold tracking-tight ${className ?? ""}`}>
      <span className="text-accent-braise">TEXAS</span>{" "}
      <span className="text-foreground">GRILLZ</span>
    </span>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/Logo.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add components/Logo.tsx components/Logo.test.tsx
git commit -m "feat: ajoute le wordmark temporaire Logo.tsx"
```

---

## Task 8: Language toggle UI

**Files:**
- Create: `components/ui/LanguageToggle.tsx`
- Test: `components/ui/LanguageToggle.test.tsx`

**Interfaces:**
- Consumes: `useLanguage` from `@/lib/i18n/LanguageContext` (Task 2).
- Produces: `LanguageToggle()`.

- [ ] **Step 1: Write the failing test `components/ui/LanguageToggle.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { LanguageToggle } from "./LanguageToggle";

describe("LanguageToggle", () => {
  it("shows the other locale's label and toggles on click", () => {
    render(
      <LanguageProvider>
        <LanguageToggle />
      </LanguageProvider>
    );

    const button = screen.getByRole("button", { name: /changer de langue/i });
    expect(button).toHaveTextContent("EN");

    fireEvent.click(button);
    expect(button).toHaveTextContent("FR");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/ui/LanguageToggle.test.tsx
```

Expected: FAIL - `./LanguageToggle` cannot be resolved.

- [ ] **Step 3: Write `components/ui/LanguageToggle.tsx`**

```tsx
"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export function LanguageToggle() {
  const { locale, toggleLocale } = useLanguage();

  return (
    <button
      type="button"
      onClick={toggleLocale}
      aria-label="Changer de langue / Change language"
      className="font-plex-mono text-sm"
    >
      {locale === "fr" ? "EN" : "FR"}
    </button>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/ui/LanguageToggle.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add components/ui/LanguageToggle.tsx components/ui/LanguageToggle.test.tsx
git commit -m "feat: ajoute le toggle de langue FR/EN"
```

---

## Task 9: Cart button

**Files:**
- Create: `components/order/CartButton.tsx`
- Test: `components/order/CartButton.test.tsx`

**Interfaces:**
- Consumes: `useCart` from `@/lib/cart/CartContext` (Task 5).
- Produces: `CartButton()`.

- [ ] **Step 1: Write the failing test `components/order/CartButton.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CartProvider, useCart } from "@/lib/cart/CartContext";
import { CartButton } from "./CartButton";

function Harness() {
  const { addItem, isCartModalOpen } = useCart();
  return (
    <div>
      <button onClick={() => addItem("texas-monster-burger")}>seed</button>
      <span data-testid="modal-open">{String(isCartModalOpen)}</span>
      <CartButton />
    </div>
  );
}

describe("CartButton", () => {
  it("shows the current item count and opens the cart modal on click", () => {
    render(
      <CartProvider>
        <Harness />
      </CartProvider>
    );

    const button = screen.getByRole("button", { name: /ouvrir le panier/i });
    expect(button).toHaveTextContent("0");

    fireEvent.click(screen.getByText("seed"));
    expect(button).toHaveTextContent("1");

    fireEvent.click(button);
    expect(screen.getByTestId("modal-open")).toHaveTextContent("true");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/order/CartButton.test.tsx
```

Expected: FAIL - `./CartButton` cannot be resolved.

- [ ] **Step 3: Write `components/order/CartButton.tsx`**

```tsx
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
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/order/CartButton.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add components/order/CartButton.tsx components/order/CartButton.test.tsx
git commit -m "feat: ajoute le bouton panier avec badge de quantité"
```

---

## Task 10: Abidjan dispatch modal

**Files:**
- Create: `components/order/AbidjanDispatchModal.tsx`
- Test: `components/order/AbidjanDispatchModal.test.tsx`

**Interfaces:**
- Consumes: `useCart` (Task 5), `formatOrderMessage` (Task 6), `succursales`/`getSuccursaleById` (Task 4), `getMenuItemById` (Task 3), `useLanguage` (Task 2).
- Produces: `AbidjanDispatchModal()` - no props, reads everything from `useCart()`/`useLanguage()`.

- [ ] **Step 1: Write the failing test `components/order/AbidjanDispatchModal.test.tsx`**

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider, useCart } from "@/lib/cart/CartContext";
import { AbidjanDispatchModal } from "./AbidjanDispatchModal";

function Harness() {
  const { addItem, openCartModal } = useCart();
  return (
    <div>
      <button onClick={() => addItem("texas-monster-burger")}>seed</button>
      <button onClick={openCartModal}>open</button>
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
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/order/AbidjanDispatchModal.test.tsx
```

Expected: FAIL - `./AbidjanDispatchModal` cannot be resolved.

- [ ] **Step 3: Write `components/order/AbidjanDispatchModal.tsx`**

```tsx
"use client";

import { useState } from "react";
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

  if (!isCartModalOpen) return null;

  const succursale = selectedSuccursaleId ? getSuccursaleById(selectedSuccursaleId) : undefined;
  const canSend = lines.length > 0 && Boolean(succursale);

  const handleSend = () => {
    if (!succursale) return;
    const message = formatOrderMessage(lines, succursale, { name, phone, deliveryLocation });
    window.open(`https://wa.me/${succursale.whatsappPhone}?text=${encodeURIComponent(message)}`, "_blank");
  };

  return (
    <div role="dialog" aria-modal="true" aria-label={t.cart.title} className="fixed inset-0 z-50 bg-background/95">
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
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/order/AbidjanDispatchModal.test.tsx
```

Expected: PASS (4 tests).

- [ ] **Step 5: Commit**

```bash
git add components/order/AbidjanDispatchModal.tsx components/order/AbidjanDispatchModal.test.tsx
git commit -m "feat: ajoute la modale de dispatch WhatsApp (panier, succursale, coordonnées)"
```

---

## Task 11: App-level providers

**Files:**
- Create: `components/Providers.tsx`
- Test: `components/Providers.test.tsx`

**Interfaces:**
- Consumes: `LanguageProvider` (Task 2), `CartProvider` (Task 5), `AbidjanDispatchModal` (Task 10).
- Produces: `Providers({ children }: { children: ReactNode })` - wraps the whole app once in `app/layout.tsx`.

- [ ] **Step 1: Write the failing test `components/Providers.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Providers } from "./Providers";

describe("Providers", () => {
  it("renders its children", () => {
    render(
      <Providers>
        <span>contenu</span>
      </Providers>
    );
    expect(screen.getByText("contenu")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/Providers.test.tsx
```

Expected: FAIL - `./Providers` cannot be resolved.

- [ ] **Step 3: Write `components/Providers.tsx`**

```tsx
"use client";

import type { ReactNode } from "react";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider } from "@/lib/cart/CartContext";
import { AbidjanDispatchModal } from "@/components/order/AbidjanDispatchModal";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <CartProvider>
        {children}
        <AbidjanDispatchModal />
      </CartProvider>
    </LanguageProvider>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/Providers.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add components/Providers.tsx components/Providers.test.tsx
git commit -m "feat: ajoute le composant Providers (langue, panier, modale)"
```

---

## Task 12: Header

**Files:**
- Create: `components/layout/Header.tsx`
- Test: `components/layout/Header.test.tsx`

**Interfaces:**
- Consumes: `Logo` (Task 7), `LanguageToggle` (Task 8), `CartButton` (Task 9), `useLanguage` (Task 2).
- Produces: `Header()`.

- [ ] **Step 1: Write the failing test `components/layout/Header.test.tsx`**

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/layout/Header.test.tsx
```

Expected: FAIL - `./Header` cannot be resolved.

- [ ] **Step 3: Write `components/layout/Header.tsx`**

```tsx
"use client";

import { Logo } from "@/components/Logo";
import { LanguageToggle } from "@/components/ui/LanguageToggle";
import { CartButton } from "@/components/order/CartButton";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Header() {
  const { t } = useLanguage();

  return (
    <header className="flex items-center justify-between border-b border-border bg-background-alt px-6 py-4">
      <Logo />
      <nav className="flex items-center gap-4 font-plex-mono text-sm">
        <a href="#catalogue">{t.nav.menu}</a>
        <a href="#succursales">{t.nav.succursales}</a>
        <LanguageToggle />
        <CartButton />
      </nav>
    </header>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/layout/Header.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add components/layout/Header.tsx components/layout/Header.test.tsx
git commit -m "feat: ajoute le Header (logo, toggle de langue, panier)"
```

---

## Task 13: Footer

**Files:**
- Create: `components/layout/Footer.tsx`
- Test: `components/layout/Footer.test.tsx`

**Interfaces:**
- Consumes: `useLanguage` (Task 2).
- Produces: `Footer()`.

- [ ] **Step 1: Write the failing test `components/layout/Footer.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { Footer } from "./Footer";

describe("Footer", () => {
  it("renders opening hours and social links", () => {
    render(
      <LanguageProvider>
        <Footer />
      </LanguageProvider>
    );

    expect(screen.getByText(/11h00/)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /instagram/i })).toHaveAttribute(
      "href",
      "https://www.instagram.com/texasgrillz/"
    );
    expect(screen.getByRole("link", { name: /facebook/i })).toHaveAttribute(
      "href",
      "https://www.facebook.com/p/Texas-GrillZ-100068946285002/"
    );
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/layout/Footer.test.tsx
```

Expected: FAIL - `./Footer` cannot be resolved.

- [ ] **Step 3: Write `components/layout/Footer.tsx`**

```tsx
"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Footer() {
  const { locale } = useLanguage();

  return (
    <footer className="border-t border-border bg-background-alt px-6 py-8 font-satoshi text-sm">
      <p>
        {locale === "fr"
          ? "Lundi au Dimanche : 11h00 – 00h00 (Service continu). Nocturne Vendredi & Samedi jusqu'à 02h00."
          : "Monday to Sunday: 11am – midnight (continuous service). Late night Friday & Saturday until 2am."}
      </p>
      <nav aria-label="Réseaux sociaux" className="mt-4 flex gap-4">
        <a href="https://www.instagram.com/texasgrillz/" target="_blank" rel="noopener noreferrer">
          Instagram
        </a>
        <a href="https://www.facebook.com/p/Texas-GrillZ-100068946285002/" target="_blank" rel="noopener noreferrer">
          Facebook
        </a>
      </nav>
    </footer>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/layout/Footer.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add components/layout/Footer.tsx components/layout/Footer.test.tsx
git commit -m "feat: ajoute le Footer (horaires, réseaux sociaux)"
```

---

## Task 14: Braise title effect (Effect 2) + poster asset

**Files:**
- Create: `public/images/braise-poster.jpg` (generated from `raw-assets/braise-loop/raw-clip.mp4`)
- Create: `components/sections/BraiseTitle.tsx`
- Test: `components/sections/BraiseTitle.test.tsx`

**Interfaces:**
- Produces: `BraiseTitle({ text }: { text: string })`.

- [ ] **Step 1: Generate the reduced-motion poster frame**

Extract one calm, well-lit frame from the *processed* loop (not the raw clip, so it matches the loop's exact grading) as the static fallback:

```bash
ffmpeg -y -ss 1.0 -i public/loop-braise.mp4 -frames:v 1 -q:v 2 public/images/braise-poster.jpg
```

Verify it was created and looks reasonable:

```bash
ls -la public/images/braise-poster.jpg
ffprobe -v error -select_streams v:0 -show_entries stream=width,height -of csv=p=0 public/images/braise-poster.jpg
```

Expected: file exists, dimensions `1280,720` (matches `public/loop-braise.mp4`).

- [ ] **Step 2: Write the failing test `components/sections/BraiseTitle.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { BraiseTitle } from "./BraiseTitle";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BraiseTitle", () => {
  it("renders the looping video by default (no reduced motion) with the title text in the SVG mask", () => {
    render(<BraiseTitle text="LA BRAISE D'ABIDJAN" />);

    expect(screen.getByRole("heading", { name: "LA BRAISE D'ABIDJAN" })).toBeInTheDocument();
    expect(document.querySelector("video source")).toHaveAttribute("src", "/loop-braise.mp4");
    expect(document.querySelector("img")).not.toBeInTheDocument();
  });

  it("falls back to the static poster when prefers-reduced-motion is set", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList);

    render(<BraiseTitle text="LA BRAISE D'ABIDJAN" />);

    expect(document.querySelector("video")).not.toBeInTheDocument();
    expect(screen.getByRole("img")).toHaveAttribute("src", "/images/braise-poster.jpg");
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/BraiseTitle.test.tsx
```

Expected: FAIL - `./BraiseTitle` cannot be resolved.

- [ ] **Step 4: Write `components/sections/BraiseTitle.tsx`**

```tsx
"use client";

import { useEffect, useId, useState } from "react";

interface BraiseTitleProps {
  text: string;
}

export function BraiseTitle({ text }: BraiseTitleProps) {
  const maskId = useId();
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
    const handleChange = (event: MediaQueryListEvent) => setReducedMotion(event.matches);
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return (
    <h1 aria-label={text} role="heading" className="relative h-[18vw] max-h-56 w-full max-w-4xl">
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <mask id={maskId}>
            <rect width="100%" height="100%" fill="black" />
            <text
              x="50%"
              y="50%"
              textAnchor="middle"
              dominantBaseline="central"
              className="font-clash"
              fontSize="72"
              fontWeight="700"
              fill="white"
            >
              {text}
            </text>
          </mask>
        </defs>
      </svg>
      <div
        aria-hidden="true"
        style={{ WebkitMaskImage: `url(#${maskId})`, maskImage: `url(#${maskId})` }}
        className="absolute inset-0"
      >
        {reducedMotion ? (
          <img src="/images/braise-poster.jpg" alt="" className="h-full w-full object-cover" />
        ) : (
          <video autoPlay muted loop playsInline className="h-full w-full object-cover">
            <source src="/loop-braise.mp4" type="video/mp4" />
          </video>
        )}
      </div>
    </h1>
  );
}
```

- [ ] **Step 5: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/BraiseTitle.test.tsx
```

Expected: PASS (2 tests).

- [ ] **Step 6: Commit**

```bash
git add public/images/braise-poster.jpg components/sections/BraiseTitle.tsx components/sections/BraiseTitle.test.tsx
git commit -m "feat: ajoute l'effet 2 - masque SVG du H1 sur la boucle braise"
```

---

## Task 15: Hero section

**Files:**
- Create: `components/sections/Hero.tsx`
- Test: `components/sections/Hero.test.tsx`

**Interfaces:**
- Consumes: `BraiseTitle` (Task 14), `useLanguage` (Task 2).
- Produces: `Hero()`.

- [ ] **Step 1: Write the failing test `components/sections/Hero.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { Hero } from "./Hero";

describe("Hero", () => {
  it("renders the braise title, tagline, and menu CTA", () => {
    render(
      <LanguageProvider>
        <Hero />
      </LanguageProvider>
    );

    expect(screen.getByRole("heading", { name: "LA BRAISE D'ABIDJAN" })).toBeInTheDocument();
    expect(screen.getByText(/excellence du grill gourmet/i)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /voir le menu/i })).toHaveAttribute("href", "#catalogue");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/Hero.test.tsx
```

Expected: FAIL - `./Hero` cannot be resolved.

- [ ] **Step 3: Write `components/sections/Hero.tsx`**

```tsx
"use client";

import { useLanguage } from "@/lib/i18n/LanguageContext";
import { BraiseTitle } from "@/components/sections/BraiseTitle";

export function Hero() {
  const { locale, t } = useLanguage();
  const title = locale === "fr" ? "LA BRAISE D'ABIDJAN" : "THE FIRE OF ABIDJAN";

  return (
    <section aria-label="Hero" className="flex min-h-screen flex-col items-center justify-center gap-6 text-center">
      <BraiseTitle text={title} />
      <p className="font-satoshi max-w-xl">{t.hero.tagline}</p>
      <a href="#catalogue" className="font-plex-mono text-accent-braise">
        {t.hero.cta}
      </a>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/Hero.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add components/sections/Hero.tsx components/sections/Hero.test.tsx
git commit -m "feat: ajoute la section Hero"
```

---

## Task 16: Burger explosion effect (Effect 1)

**Files:**
- Create: `components/sections/BurgerExplosion.tsx`
- Test: `components/sections/BurgerExplosion.test.tsx`

**Interfaces:**
- Produces: `BurgerExplosion()`. Uses `gsap`, `@gsap/react`'s `useGSAP`, `gsap/ScrollTrigger`.

- [ ] **Step 1: Write the failing test `components/sections/BurgerExplosion.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { BurgerExplosion } from "./BurgerExplosion";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("BurgerExplosion", () => {
  it("renders a canvas by default (no reduced motion)", () => {
    render(<BurgerExplosion />);
    expect(screen.getByLabelText("Texas Monster Burger, ingrédients séparés").tagName).toBe("CANVAS");
  });

  it("falls back to the static final frame when prefers-reduced-motion is set", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList);

    render(<BurgerExplosion />);

    const fallback = screen.getByAltText("Texas Monster Burger, ingrédients séparés");
    expect(fallback.tagName).toBe("IMG");
    expect(fallback).toHaveAttribute("src", "/sequence-burger/burger_045.jpg");
    expect(document.querySelector("canvas")).not.toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/BurgerExplosion.test.tsx
```

Expected: FAIL - `./BurgerExplosion` cannot be resolved.

- [ ] **Step 3: Write `components/sections/BurgerExplosion.tsx`**

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 45;
const frameUrl = (frame: number) => `/sequence-burger/burger_${String(frame).padStart(3, "0")}.jpg`;

export function BurgerExplosion() {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imagesRef = useRef<HTMLImageElement[]>([]);
  const [imagesLoaded, setImagesLoaded] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;
    let loadedCount = 0;
    const images: HTMLImageElement[] = [];

    for (let frame = 1; frame <= FRAME_COUNT; frame += 1) {
      const image = new Image();
      image.src = frameUrl(frame);
      image.onload = () => {
        loadedCount += 1;
        if (loadedCount === FRAME_COUNT && !cancelled) setImagesLoaded(true);
      };
      images.push(image);
    }

    imagesRef.current = images;
    return () => {
      cancelled = true;
    };
  }, [reducedMotion]);

  const drawFrame = (frame: number) => {
    const canvas = canvasRef.current;
    const image = imagesRef.current[frame - 1];
    if (!canvas || !image || !image.complete) return;
    const context = canvas.getContext("2d");
    if (!context) return;
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    context.drawImage(image, 0, 0);
  };

  useEffect(() => {
    if (imagesLoaded) drawFrame(1);
  }, [imagesLoaded]);

  useGSAP(
    () => {
      if (reducedMotion || !imagesLoaded || !containerRef.current) return;
      const proxy = { frame: 1 };
      gsap.to(proxy, {
        frame: FRAME_COUNT,
        ease: "none",
        onUpdate: () => drawFrame(Math.round(proxy.frame)),
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          pin: true,
        },
      });
    },
    { dependencies: [imagesLoaded, reducedMotion], scope: containerRef }
  );

  return (
    <section ref={containerRef} aria-label="Explosion du burger" className="relative h-screen bg-background">
      {reducedMotion ? (
        <img
          src={frameUrl(FRAME_COUNT)}
          alt="Texas Monster Burger, ingrédients séparés"
          className="h-full w-full object-contain"
        />
      ) : (
        <canvas
          ref={canvasRef}
          aria-label="Texas Monster Burger, ingrédients séparés"
          className="h-full w-full object-contain"
        />
      )}
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/BurgerExplosion.test.tsx
```

Expected: PASS (2 tests). `<canvas>` has no accessible role by default in jsdom - `getByLabelText` resolves through `aria-label` directly on the element, which works regardless of role; if it doesn't resolve, use `document.querySelector('canvas[aria-label="Texas Monster Burger, ingrédients séparés"]')` instead and assert on that element.

- [ ] **Step 5: Commit**

```bash
git add components/sections/BurgerExplosion.tsx components/sections/BurgerExplosion.test.tsx
git commit -m "feat: ajoute l'effet 1 - scrub canvas de l'explosion du burger"
```

---

## Task 17: Grill-to-plate effect (Effect 3)

**Files:**
- Create: `components/sections/GrillToPlate.tsx`
- Test: `components/sections/GrillToPlate.test.tsx`

**Interfaces:**
- Produces: `GrillToPlate()`. Uses `gsap`, `@gsap/react`'s `useGSAP`, `gsap/ScrollTrigger`.

- [ ] **Step 1: Write the failing test `components/sections/GrillToPlate.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi, afterEach } from "vitest";
import { GrillToPlate } from "./GrillToPlate";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GrillToPlate", () => {
  it("renders both states with the plated image starting transparent (scrub-driven)", () => {
    render(<GrillToPlate />);

    expect(screen.getByAltText("Viande sur la grille")).toHaveAttribute(
      "src",
      "/images/grill-to-plate/grill-state.jpg"
    );
    const plated = screen.getByAltText("Assiette dressée");
    expect(plated).toHaveAttribute("src", "/images/grill-to-plate/plated-state.jpg");
    expect(plated.style.opacity).toBe("0");
  });

  it("shows the final plated state directly when prefers-reduced-motion is set", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({
      matches: true,
      media: "(prefers-reduced-motion: reduce)",
      onchange: null,
      addEventListener: () => {},
      removeEventListener: () => {},
      addListener: () => {},
      removeListener: () => {},
      dispatchEvent: () => false,
    } as unknown as MediaQueryList);

    render(<GrillToPlate />);
    expect(screen.getByAltText("Assiette dressée").style.opacity).toBe("1");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/GrillToPlate.test.tsx
```

Expected: FAIL - `./GrillToPlate` cannot be resolved.

- [ ] **Step 3: Write `components/sections/GrillToPlate.tsx`**

```tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function GrillToPlate() {
  const containerRef = useRef<HTMLDivElement>(null);
  const plateRef = useRef<HTMLImageElement>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mediaQuery.matches);
  }, []);

  useGSAP(
    () => {
      if (reducedMotion || !containerRef.current || !plateRef.current) return;
      gsap.to(plateRef.current, {
        opacity: 1,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom top",
          scrub: true,
          pin: true,
        },
      });
    },
    { dependencies: [reducedMotion], scope: containerRef }
  );

  return (
    <section ref={containerRef} aria-label="Du grill à l'assiette" className="relative h-screen">
      <img
        src="/images/grill-to-plate/grill-state.jpg"
        alt="Viande sur la grille"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <img
        ref={plateRef}
        src="/images/grill-to-plate/plated-state.jpg"
        alt="Assiette dressée"
        className="absolute inset-0 h-full w-full object-cover"
        style={{ opacity: reducedMotion ? 1 : 0 }}
      />
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/GrillToPlate.test.tsx
```

Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add components/sections/GrillToPlate.tsx components/sections/GrillToPlate.test.tsx
git commit -m "feat: ajoute l'effet 3 - crossfade scrollé grill vers assiette"
```

---

## Task 18: Catalogue section

**Files:**
- Create: `components/sections/Catalogue.tsx`
- Test: `components/sections/Catalogue.test.tsx`

**Interfaces:**
- Consumes: `menuItems`, `type MenuCategory`, `type MenuItem`, `type PriceVariant` (Task 3); `useCart` (Task 5); `useLanguage` (Task 2).
- Produces: `Catalogue()`.

- [ ] **Step 1: Write the failing test `components/sections/Catalogue.test.tsx`**

```tsx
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
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/Catalogue.test.tsx
```

Expected: FAIL - `./Catalogue` cannot be resolved.

- [ ] **Step 3: Write `components/sections/Catalogue.tsx`**

```tsx
"use client";

import { useState } from "react";
import { menuItems, type MenuCategory, type MenuItem, type PriceVariant } from "@/lib/data/menu";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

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

  return (
    <article aria-label={item.name[locale]} className="flex flex-col gap-2 rounded border border-border bg-surface p-4">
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
            >
              {variants.map((variant) => (
                <option key={variant.label.fr} value={variant.label.fr}>
                  {variant.label[locale]}
                </option>
              ))}
            </select>
          ) : null}
          <button type="button" onClick={() => addItem(item.id, selectedVariant)} className="text-accent-braise">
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
          <h2 className="font-clash mb-4 text-2xl">{CATEGORY_LABELS[category][locale]}</h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/Catalogue.test.tsx
```

Expected: PASS (3 tests).

- [ ] **Step 5: Commit**

```bash
git add components/sections/Catalogue.tsx components/sections/Catalogue.test.tsx
git commit -m "feat: ajoute la section Catalogue (5 catégories, ajout au panier)"
```

---

## Task 19: Succursales section

**Files:**
- Create: `components/sections/Succursales.tsx`
- Test: `components/sections/Succursales.test.tsx`

**Interfaces:**
- Consumes: `succursales` (Task 4); `useCart` (Task 5); `useLanguage` (Task 2).
- Produces: `Succursales()`.

- [ ] **Step 1: Write the failing test `components/sections/Succursales.test.tsx`**

```tsx
import { render, screen, fireEvent, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LanguageProvider } from "@/lib/i18n/LanguageContext";
import { CartProvider, useCart } from "@/lib/cart/CartContext";
import { Succursales } from "./Succursales";

function StateProbe() {
  const { selectedSuccursaleId, isCartModalOpen } = useCart();
  return (
    <div>
      <span data-testid="succursale">{selectedSuccursaleId ?? "none"}</span>
      <span data-testid="modal-open">{String(isCartModalOpen)}</span>
    </div>
  );
}

describe("Succursales", () => {
  it("renders the 5 succursales with their zones", () => {
    render(
      <LanguageProvider>
        <CartProvider>
          <Succursales />
        </CartProvider>
      </LanguageProvider>
    );
    expect(screen.getAllByRole("article")).toHaveLength(5);
    expect(screen.getByText("Zone 4 (Marcory)")).toBeInTheDocument();
  });

  it("selects the succursale and opens the cart modal when its order button is clicked", () => {
    render(
      <LanguageProvider>
        <CartProvider>
          <StateProbe />
          <Succursales />
        </CartProvider>
      </LanguageProvider>
    );

    const card = screen.getByRole("article", { name: "Yopougon" });
    fireEvent.click(within(card).getByRole("button"));

    expect(screen.getByTestId("succursale")).toHaveTextContent("yopougon");
    expect(screen.getByTestId("modal-open")).toHaveTextContent("true");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/Succursales.test.tsx
```

Expected: FAIL - `./Succursales` cannot be resolved.

- [ ] **Step 3: Write `components/sections/Succursales.tsx`**

```tsx
"use client";

import { succursales } from "@/lib/data/succursales";
import { useCart } from "@/lib/cart/CartContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export function Succursales() {
  const { locale, t } = useLanguage();
  const { setSuccursale, openCartModal } = useCart();

  const handleOrderClick = (id: string) => {
    setSuccursale(id);
    openCartModal();
  };

  return (
    <section id="succursales" aria-label="Succursales" className="px-6 py-16">
      <h2 className="font-clash mb-6 text-2xl">
        {locale === "fr" ? "Nos 5 succursales à Abidjan" : "Our 5 locations in Abidjan"}
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {succursales.map((succursale) => (
          <article key={succursale.id} aria-label={succursale.name} className="rounded border border-border bg-surface p-4">
            <h3 className="font-clash text-lg">{succursale.name}</h3>
            <p className="font-satoshi text-sm">{succursale.ambiance[locale]}</p>
            <p className="font-plex-mono text-xs">{succursale.zonesCovered.join(", ")}</p>
            <button type="button" onClick={() => handleOrderClick(succursale.id)} className="text-accent-braise">
              {t.cart.title}
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- components/sections/Succursales.test.tsx
```

Expected: PASS (2 tests).

- [ ] **Step 5: Commit**

```bash
git add components/sections/Succursales.tsx components/sections/Succursales.test.tsx
git commit -m "feat: ajoute la section Succursales (5 cartes, CTA commande)"
```

---

## Task 20: App shell - fonts, theme tokens, providers wiring

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`

**Interfaces:**
- Consumes: `Providers` (Task 11).
- Produces: the palette/typography tokens (`--color-background`, `--color-background-alt`, `--color-surface`, `--color-border`, `--color-accent-braise`, `--color-accent-gold`, `--color-foreground`, `--font-clash`, `--font-satoshi`, `--font-space-grotesque`, `--font-plex-mono`) that every earlier component task's Tailwind classes (`text-accent-braise`, `bg-background-alt`, `font-clash`, `font-satoshi`, `font-plex-mono`, etc.) rely on. No isolated automated test for this task (a Server Component `<html>` root layout isn't practically testable with RTL) - verified via `npm run build` and the manual visual check in Task 22.

- [ ] **Step 1: Rewrite `app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Space_Grotesque, IBM_Plex_Mono } from "next/font/google";
import { Providers } from "@/components/Providers";
import "./globals.css";

const spaceGrotesque = Space_Grotesque({
  variable: "--font-space-grotesque-raw",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono-raw",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "Texas GrillZ Abidjan - La Véritable Braise d'Abidjan",
  description:
    "Texas GrillZ, l'excellence du grill gourmet à Abidjan : burgers, grillades et barbecue, à commander via WhatsApp dans 5 succursales.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="fr"
      className={`${spaceGrotesque.variable} ${plexMono.variable} h-full antialiased`}
    >
      <head>
        <link rel="preconnect" href="https://api.fontshare.com" />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=clash-display@200,400,500,600,700&display=swap"
        />
        <link
          rel="stylesheet"
          href="https://api.fontshare.com/v2/css?f[]=satoshi@300,400,500,700,900&display=swap"
        />
      </head>
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Rewrite `app/globals.css`**

```css
@import "tailwindcss";

@theme inline {
  --color-background: #0b0b0c;
  --color-background-alt: #141312;
  --color-surface: #1e1c1a;
  --color-border: #2d2926;
  --color-accent-braise: #ff4500;
  --color-accent-gold: #e65100;
  --color-foreground: #f5f1ec;

  --font-clash: "Clash Display", sans-serif;
  --font-satoshi: "Satoshi", sans-serif;
  --font-space-grotesque: var(--font-space-grotesque-raw);
  --font-plex-mono: var(--font-plex-mono-raw);
}

body {
  background: var(--color-background);
  color: var(--color-foreground);
  font-family: var(--font-satoshi);
}
```

- [ ] **Step 3: Verify the build compiles**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run typecheck
npm run build
```

Expected: both succeed with no errors. If `npm run build` reports an unused `public/next.svg`/`public/vercel.svg` import warning from the old scaffold - ignore it, those files are untouched leftovers from `create-next-app` and out of scope here.

- [ ] **Step 4: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "feat: câble les polices (Fontshare + next/font), la palette 60-30-10 et les Providers"
```

---

## Task 21: Page composition

**Files:**
- Modify: `app/page.tsx`
- Test: `app/page.test.tsx`

**Interfaces:**
- Consumes: `Header` (Task 12), `Footer` (Task 13), `Hero` (Task 15), `BurgerExplosion` (Task 16), `Catalogue` (Task 18), `GrillToPlate` (Task 17), `Succursales` (Task 19), `Providers` (Task 11).
- Produces: `Home()` - the default export of `app/page.tsx`.

- [ ] **Step 1: Write the failing test `app/page.test.tsx`**

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Providers } from "@/components/Providers";
import Home from "./page";

describe("Home page", () => {
  it("renders header, all 5 sections, and footer in order", () => {
    render(
      <Providers>
        <Home />
      </Providers>
    );

    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("contentinfo")).toBeInTheDocument();
    expect(screen.getByLabelText("Hero")).toBeInTheDocument();
    expect(screen.getByLabelText("Explosion du burger")).toBeInTheDocument();
    expect(screen.getByLabelText("Catalogue")).toBeInTheDocument();
    expect(screen.getByLabelText("Du grill à l'assiette")).toBeInTheDocument();
    expect(screen.getByLabelText("Succursales")).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- app/page.test.tsx
```

Expected: FAIL - the current `app/page.tsx` still renders the `create-next-app` placeholder, none of the expected landmarks exist.

- [ ] **Step 3: Rewrite `app/page.tsx`**

```tsx
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/sections/Hero";
import { BurgerExplosion } from "@/components/sections/BurgerExplosion";
import { Catalogue } from "@/components/sections/Catalogue";
import { GrillToPlate } from "@/components/sections/GrillToPlate";
import { Succursales } from "@/components/sections/Succursales";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <BurgerExplosion />
        <Catalogue />
        <GrillToPlate />
        <Succursales />
      </main>
      <Footer />
    </>
  );
}
```

- [ ] **Step 4: Run test to verify it passes**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run test -- app/page.test.tsx
```

Expected: PASS (1 test).

- [ ] **Step 5: Commit**

```bash
git add app/page.tsx app/page.test.tsx
git commit -m "feat: compose la page d'accueil (header, 5 sections, footer)"
```

---

## Task 22: Final verification and wrap-up

**Files:**
- Modify: `PROJECT_STATUS.md`

- [ ] **Step 1: Run the full automated suite**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run lint
npm run typecheck
npm run test
npm run build
```

Expected: all four succeed with zero errors/warnings introduced by this work (pre-existing scaffold warnings, if any, are not this task's concern).

- [ ] **Step 2: Manual visual check in the browser**

```bash
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use default
npm run dev
```

Open `http://localhost:3001` and verify, scrolling top to bottom:
- Effect 2 (braise): the H1 "LA BRAISE D'ABIDJAN" shows the looping fire video inside the letter shapes, autoplaying muted.
- Effect 1 (burger): scrolling through the burger section scrubs through the 45 frames smoothly, pinned while scrubbing.
- Catalogue: all 5 categories render, the 3 hero photos display correctly, "Ajouter au panier" updates the header's cart badge.
- Effect 3 (grill→plate): scrolling through that section crossfades from the grill photo to the plated photo.
- Succursales: clicking "Votre commande" on a card opens the modal with that succursale pre-selected; sending with an empty cart is disabled; adding an item and a succursale enables "Transmettre la commande via WhatsApp" and clicking it opens a new tab to `https://wa.me/PHONE_PLACEHOLDER?text=...`.
- Toggle FR/EN in the header and confirm menu/cart/succursales text switches language.

Then, in the browser devtools, enable "prefers reduced motion" (Chrome DevTools → Rendering tab → Emulate CSS media feature `prefers-reduced-motion: reduce`) and reload: confirm the burger section shows the static final frame, the braise H1 shows the static poster, and the grill/plate section shows the plated photo directly with no scrub.

- [ ] **Step 3: Update `PROJECT_STATUS.md`**

Replace its content to reflect Phase 3 completion - state that the data layer, i18n, cart/WhatsApp dispatch, all page sections, and the 3 effects are built and tested, list the still-open items (real WhatsApp phone numbers to replace `PHONE_PLACEHOLDER`, the temporary `Logo.tsx` wordmark pending a real logo, no e2e tests), and note there is no next phase defined yet beyond those two placeholders.

- [ ] **Step 4: Commit**

```bash
git add PROJECT_STATUS.md
git commit -m "feat: construction des composants et effets V1

Implémente le catalogue complet, les 5 succursales, le panier de
dispatch WhatsApp, l'i18n FR/EN, et les 3 effets scroll-driven (burger
éclaté, masque braise sur le H1, crossfade grill vers assiette)."
```

**Do not run `git push`.**
