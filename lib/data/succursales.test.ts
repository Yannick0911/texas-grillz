import { describe, expect, it } from "vitest";
import { waHref } from "@/lib/contact";
import { succursales, getSuccursaleById } from "./succursales";

describe("succursales data", () => {
  it("has exactly 5 succursales", () => {
    expect(succursales).toHaveLength(5);
  });

  it("every succursale has a name, at least one zone, and no invented phone", () => {
    for (const succursale of succursales) {
      expect(succursale.name).toBeTruthy();
      expect(succursale.zonesCovered.length).toBeGreaterThan(0);
      // Aucun numéro sourcé : la cible reste vide, le site affiche le message de démo.
      expect(waHref(succursale.whatsappPhone)).toBeNull();
      expect(succursale.ambiance.fr).toBeTruthy();
      expect(succursale.ambiance.en).toBeTruthy();
    }
  });

  it("finds a succursale by id", () => {
    expect(getSuccursaleById("zone-4")?.name).toBe("Zone 4 (Marcory)");
    expect(getSuccursaleById("does-not-exist")).toBeUndefined();
  });
});
