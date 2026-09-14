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

  it("exposes the featured items with matching public/images/menu paths", () => {
    const withImages = menuItems.filter((item) => item.image);
    const paths = withImages.map((item) => item.image).sort();
    expect(paths).toEqual(
      [
        "/images/menu/brochettes-boeuf.png",
        "/images/menu/cotelettes-agneau.png",
        "/images/menu/poisson-capitaine.png",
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
