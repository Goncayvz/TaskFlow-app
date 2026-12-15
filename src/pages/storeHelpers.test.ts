import { describe, expect, it } from "vitest";
import { STORE_ITEMS } from "../data/storeItems";
import {
    getStoreItemStatus,
    getStoreItemsByCategory,
    isStoreItemAffordable,
} from "./storeHelpers";

describe("store presentation helpers", () => {
    it("uses the purchase state for unowned items", () => {
        expect(getStoreItemStatus(false, false)).toBe("available");
    });

    it("rejects purchases that exceed the available XP", () => {
        expect(isStoreItemAffordable(39, 40)).toBe(false);
        expect(isStoreItemAffordable(40, 40)).toBe(true);
    });

    it("shows owned items as activatable and active items as active", () => {
        expect(getStoreItemStatus(true, false)).toBe("owned");
        expect(getStoreItemStatus(true, true)).toBe("active");
    });

    it("filters products when the selected category changes", () => {
        expect(getStoreItemsByCategory(STORE_ITEMS, "themes")).toHaveLength(12);
        expect(getStoreItemsByCategory(STORE_ITEMS, "backgrounds")).toHaveLength(8);
        expect(getStoreItemsByCategory(STORE_ITEMS, "icons")).toHaveLength(17);
        expect(getStoreItemsByCategory(STORE_ITEMS, "profile-decorations")).toHaveLength(6);
        for (const category of ["cursor-effects", "profile-backgrounds", "card-styles", "task-labels", "xp-effects", "special-badges"] as const) {
            expect(getStoreItemsByCategory(STORE_ITEMS, category)).toHaveLength(5);
        }
    });
});
