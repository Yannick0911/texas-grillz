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
