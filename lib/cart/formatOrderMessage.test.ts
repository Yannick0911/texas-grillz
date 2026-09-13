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
    // Note: The separator is U+202F (narrow no-break space) from toLocaleString("fr-FR")
    expect(message).toContain(`1x Texas Monster Burger (Le Hit 3D) (6${String.fromCharCode(0x202f)}500 FCFA)`);
    expect(message).toContain(`2x Poulet Braisé Texas (Demi / Entier) (Demi) (7${String.fromCharCode(0x202f)}000 FCFA)`);
    expect(message).toContain(`13${String.fromCharCode(0x202f)}500 FCFA`);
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
