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
  /** undefined for items with no standalone price (e.g. sauces) — not addable to the cart. */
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
    image: "/images/menu/cotelettes-agneau.png",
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
    image: "/images/menu/poisson-capitaine.png",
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
    image: "/images/menu/brochettes-boeuf.png",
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

/** Prix unitaire d'une ligne de panier ; 0 si l'article ou la variante n'existe pas. */
export function unitPriceOf(itemId: string, variantLabel?: string): number {
  const item = getMenuItemById(itemId);
  if (!item || item.price === undefined) return 0;
  if (typeof item.price === "number") return item.price;
  return item.price.find((v) => v.label.fr === variantLabel)?.price ?? 0;
}
