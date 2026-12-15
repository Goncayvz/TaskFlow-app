import { describe, expect, it } from "vitest";
import { NEW_ICON_ITEMS, STORE_COLLECTIONS } from "./storeCatalogExtensions";
import { STORE_ITEMS } from "./storeItems";

describe("new icon store catalog", () => {
  it("adds fifteen uniquely identified, illustrated icons to their collections", () => {
    expect(NEW_ICON_ITEMS).toHaveLength(15);
    expect(new Set(NEW_ICON_ITEMS.map((item) => item.id)).size).toBe(15);
    expect(new Set(NEW_ICON_ITEMS.map((item) => item.visualKey)).size).toBe(15);
    expect(NEW_ICON_ITEMS.every((item) => item.category === "icons" && item.visualKey?.startsWith("icon-"))).toBe(true);

    for (const item of NEW_ICON_ITEMS) {
      expect(STORE_ITEMS.some((catalogItem) => catalogItem.id === item.id)).toBe(true);
      const collection = STORE_COLLECTIONS.find(({ id }) => id === item.collectionId);
      expect(collection?.itemIds).toContain(item.id);
      expect(item.price).toBeGreaterThan(0);
      expect(item.rarity).toBeDefined();
    }
  });

  it("preserves the existing celestial and nature icon products", () => {
    expect(STORE_ITEMS.find(({ id }) => id === "icon-celestial")?.category).toBe("icons");
    expect(STORE_ITEMS.find(({ id }) => id === "icon-nature")?.category).toBe("icons");
    expect(STORE_ITEMS.filter(({ category }) => category === "icons")).toHaveLength(17);
  });
});
