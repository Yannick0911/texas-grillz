export interface BestSellerItem {
  /** Identifiant de `menu.ts` : le prix affiché et le prix du panier viennent de la même source. */
  id: string;
  variant?: string;
  name: { fr: string; en: string };
  shortName: string;
  bgTitle: string;
  badge: { fr: string; en: string };
  description: { fr: string; en: string };
  modelPath: string;
  poster: string;
  scale: number;
  initialY: number;
}

export const BEST_SELLERS: BestSellerItem[] = [
  {
    id: "texas-monster-burger",
    name: { fr: "Texas Monster Burger", en: "Texas Monster Burger" },
    shortName: "Burger",
    bgTitle: "TEXAS MONSTER",
    badge: { fr: "Signature croustillante", en: "Crunchy signature" },
    description: {
      fr: "Double steak Black Angus 180g grillé sur flamme vive, double cheddar affiné coulant, bacon fumé croustillant au bois de hêtre et sauce secrète Texas Smoke.",
      en: "Double flame-grilled 180g Black Angus patty, aged melting cheddar, beechwood-smoked crispy bacon and Texas Smoke secret sauce.",
    },
    modelPath: "/models/texas-monster-burger.glb",
    poster: "/images/menu/texas-monster-burger.jpg",
    scale: 3.8,
    initialY: -2.0,
  },
  {
    id: "poulet-braise-texas",
    variant: "Demi",
    name: { fr: "Demi-poulet braisé Texas", en: "Texas braised half chicken" },
    shortName: "Poulet",
    bgTitle: "POULET BRAISÉ",
    badge: { fr: "Marinade 24 h", en: "24-hour marinade" },
    description: {
      fr: "Demi-poulet fermier mariné 24h au piment doux et ail des bois, laqué à la flamme au miel épicé. Peau caramélisée et chair ultra-fondante.",
      en: "Half farm chicken marinated 24h with sweet pepper and wild garlic, fire-glazed with spiced honey. Crispy skin and tender juicy meat.",
    },
    modelPath: "/models/poulet-braise.glb",
    poster: "/images/menu/poulet-braise.jpg",
    scale: 3.2,
    initialY: -2.0,
  },
  {
    id: "travers-porc-fume",
    name: { fr: "Travers de porc fumé", en: "Smoked pork ribs" },
    shortName: "Ribs",
    bgTitle: "BBQ RIBS",
    badge: { fr: "Cuisson lente 6 h", en: "6-hour slow cook" },
    description: {
      fr: "Travers de porc cuits à basse température au bois de hêtre, caramélisés à la sauce barbecue miel-piment. Fondant absolu.",
      en: "Beechwood slow-smoked pork ribs, caramelized with sweet-chili barbecue glaze. Tender fall-off-the-bone texture.",
    },
    modelPath: "/models/smokey-bbq-ribs.glb",
    poster: "/images/menu/smokey-bbq-ribs.jpg",
    scale: 4.2,
    initialY: -2.0,
  },
];
