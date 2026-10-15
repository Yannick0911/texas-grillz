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
      missingFields: "Renseignez votre nom, un numéro de téléphone valide et le lieu de livraison.",
      demoWhatsapp:
        "En version finale, ce bouton ouvrira la commande WhatsApp de la succursale.",
      demoMessageLabel: "Message qui sera envoyé :",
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
      missingFields: "Enter your name, a valid phone number and the delivery location.",
      demoWhatsapp: "In the final version, this button will open the branch's WhatsApp order.",
      demoMessageLabel: "Message that will be sent:",
    },
    languageToggle: { label: "FR" },
  },
} as const;

export type Dictionary = (typeof dictionary)["fr"];
