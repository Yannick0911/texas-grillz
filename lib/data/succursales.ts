export interface Succursale {
  id: string;
  name: string;
  zonesCovered: string[];
  /** Vide tant que le client n'a pas fourni le numéro : jamais de numéro inventé (lib/contact.ts renvoie null). */
  whatsappPhone: string;
  ambiance: { fr: string; en: string };
}

export const succursales: Succursale[] = [
  {
    id: "zone-4",
    name: "Zone 4 (Marcory)",
    zonesCovered: ["Bietry", "Zone 4C", "Treichville", "Koumassi"],
    whatsappPhone: "",
    ambiance: {
      fr: "Steakhouse & Lounge, terrasse extérieure.",
      en: "Steakhouse & lounge, outdoor terrace.",
    },
  },
  {
    id: "riviera-jardin",
    name: "Riviera Jardin (Cocody)",
    zonesCovered: ["Riviera 1", "Riviera 2", "Riviera 3", "Riviera 4", "Palmeraie", "Faya", "M'Badon"],
    whatsappPhone: "",
    ambiance: {
      fr: "Service Express & vente à emporter famille.",
      en: "Express service & family take-away.",
    },
  },
  {
    id: "deux-plateaux",
    name: "Deux-Plateaux (Cocody)",
    zonesCovered: ["Vallon", "Les Perles", "Aghien", "ENA", "Dansoman"],
    whatsappPhone: "",
    ambiance: {
      fr: "Cadres, business lunches & livraisons bureau.",
      en: "Executives, business lunches & office delivery.",
    },
  },
  {
    id: "yopougon",
    name: "Yopougon",
    zonesCovered: ["Maroc", "Niangon", "Selmer", "Bel Air", "Toit Rouge"],
    whatsappPhone: "",
    ambiance: {
      fr: "Ambiance braise festive & portions géantes.",
      en: "Festive grill atmosphere & giant portions.",
    },
  },
  {
    id: "cite-des-arts",
    name: "Cité des Arts (Cocody)",
    zonesCovered: ["Plateau", "Cité des Arts", "Mermoz", "Cocody Centre"],
    whatsappPhone: "",
    ambiance: {
      fr: "Proximité étudiants, jeunes professionnels.",
      en: "Close to students & young professionals.",
    },
  },
];

export function getSuccursaleById(id: string): Succursale | undefined {
  return succursales.find((succursale) => succursale.id === id);
}
