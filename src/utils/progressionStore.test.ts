import { describe, expect, it, vi } from "vitest";
import { STORE_ITEMS, type StoreCategory } from "../data/storeItems";
import { STORE_COLLECTIONS } from "../data/storeCatalogExtensions";
import {
    activateStoreItemInProgression,
    createDefaultProgression,
    deactivateStoreItemInProgression,
    isProgressionStoreItemActive,
    isProgressionStoreItemOwned,
    loadProgression,
    parseProgressionData,
    persistProgressionBeforeCommit,
    purchaseStoreItemInProgression,
    PROGRESSION_STORAGE_KEY,
    type ProgressionData,
    type ProgressionStorage,
} from "./progressionStore";

class MemoryStorage implements ProgressionStorage {
    private readonly values = new Map<string, string>();

    getItem(key: string): string | null {
        return this.values.get(key) ?? null;
    }

    setItem(key: string, value: string): void {
        this.values.set(key, value);
    }
}

describe("progression store data", () => {
    it("keeps legacy item IDs and gives every new category a complete catalog", () => {
        const categories: StoreCategory[] = [
            "themes",
            "backgrounds",
            "icons",
            "profile-decorations",
        ];

        expect(STORE_ITEMS).toHaveLength(73);
        expect(STORE_ITEMS.every((item) => item.price > 0)).toBe(true);
        expect(new Set(STORE_ITEMS.map((item) => item.id)).size).toBe(STORE_ITEMS.length);
        expect(STORE_ITEMS.every((item) => item.rarity !== undefined)).toBe(true);
        expect(STORE_ITEMS.map((item) => item.id)).toEqual(expect.arrayContaining([
            "background-aurora", "background-forest", "icon-celestial", "icon-nature",
            "decoration-golden-frame", "decoration-sparkle",
        ]));
        for (const category of categories) {
            expect(
                STORE_ITEMS.filter((item) => item.category === category)
            ).toHaveLength(category === "themes" ? 12 : category === "backgrounds" ? 8 : category === "profile-decorations" ? 6 : 17);
        }
        for (const category of ["cursor-effects", "profile-backgrounds", "card-styles", "task-labels", "xp-effects", "special-badges"] as const) {
            expect(STORE_ITEMS.filter((item) => item.category === category)).toHaveLength(5);
        }
        expect(STORE_COLLECTIONS).toHaveLength(5);
        expect(STORE_COLLECTIONS.every((collection) => collection.itemIds.length >= 6)).toBe(true);
    });

    it("purchases, activates, and reloads every new theme without changing backgrounds", () => {
        const newThemeIds = STORE_ITEMS.filter(
            (item) =>
                item.category === "themes" &&
                item.id !== "theme-midnight" &&
                item.id !== "theme-violet"
        ).map((item) => item.id);
        const storage = new MemoryStorage();
        let progression: ProgressionData = {
            ...createDefaultProgression(),
            availableXp: 2000,
            ownedStoreItemIds: ["background-forest"],
            activeStoreItems: {
                ...createDefaultProgression().activeStoreItems,
                backgrounds: "background-forest",
            },
        };

        for (const themeId of newThemeIds) {
            expect(
                activateStoreItemInProgression(progression, themeId)
            ).toBeNull();

            const purchased = purchaseStoreItemInProgression(
                progression,
                themeId
            );
            if (!purchased) throw new Error(`Expected purchase for ${themeId}`);
            expect(purchased.availableXp).toBe(progression.availableXp - 150);

            const activated = activateStoreItemInProgression(
                purchased,
                themeId
            );
            if (!activated) throw new Error(`Expected activation for ${themeId}`);
            expect(activated.activeStoreItems.themes).toBe(themeId);
            expect(activated.activeStoreItems.backgrounds).toBe(
                "background-forest"
            );
            expect(persistProgressionBeforeCommit(activated, () => {}, storage))
                .toBe(true);

            progression = loadProgression(storage);
            expect(progression.activeStoreItems.themes).toBe(themeId);
            expect(progression.activeStoreItems.backgrounds).toBe(
                "background-forest"
            );
        }

        expect(progression.availableXp).toBe(500);
        expect(progression.ownedStoreItemIds).toEqual([
            "background-forest",
            ...newThemeIds,
        ]);
    });

    it("purchases an item when the XP balance is sufficient", () => {
        const progression = {
            ...createDefaultProgression(),
            totalEarnedXp: 250,
            availableXp: 250,
            rewardedSessionIds: ["session-1"],
        };

        const purchased = purchaseStoreItemInProgression(
            progression,
            "theme-midnight"
        );

        expect(purchased?.availableXp).toBe(150);
        expect(purchased?.totalEarnedXp).toBe(250);
        expect(purchased?.ownedStoreItemIds).toContain("theme-midnight");
        expect(purchased?.rewardedSessionIds).toEqual(["session-1"]);
        expect(progression.availableXp).toBe(250);
        expect(progression.ownedStoreItemIds).toEqual([]);
    });

    it("rejects item IDs that are not in the catalog", () => {
        const progression = {
            ...createDefaultProgression(),
            availableXp: 250,
        };

        expect(
            purchaseStoreItemInProgression(progression, "missing-item")
        ).toBeNull();
        expect(progression.availableXp).toBe(250);
        expect(progression.ownedStoreItemIds).toEqual([]);
    });

    it("rejects a purchase without enough XP and leaves the progression unchanged", () => {
        const progression = {
            ...createDefaultProgression(),
            availableXp: 99,
        };

        expect(
            purchaseStoreItemInProgression(progression, "theme-midnight")
        ).toBeNull();
        expect(progression.availableXp).toBe(99);
        expect(progression.ownedStoreItemIds).toEqual([]);
    });

    it("rejects purchasing an already owned item", () => {
        const progression = {
            ...createDefaultProgression(),
            availableXp: 250,
            ownedStoreItemIds: ["theme-midnight"],
        };

        expect(
            purchaseStoreItemInProgression(progression, "theme-midnight")
        ).toBeNull();
        expect(progression.availableXp).toBe(250);
    });

    it("deducts XP only once for a successful purchase", () => {
        const progression = {
            ...createDefaultProgression(),
            availableXp: 250,
        };
        const purchased = purchaseStoreItemInProgression(
            progression,
            "theme-midnight"
        );

        expect(purchased?.availableXp).toBe(150);
        expect(
            purchaseStoreItemInProgression(
                purchased ?? progression,
                "theme-midnight"
            )
        ).toBeNull();
        expect(purchased?.availableXp).toBe(150);
    });

    it("does not activate an item that has not been purchased", () => {
        const progression = createDefaultProgression();

        expect(
            activateStoreItemInProgression(progression, "theme-midnight")
        ).toBeNull();
        expect(progression.activeStoreItems.themes).toBeNull();
    });

    it("activates an owned item without spending XP", () => {
        const purchased = {
            ...createDefaultProgression(),
            totalEarnedXp: 250,
            availableXp: 150,
            ownedStoreItemIds: ["theme-midnight"],
        };

        const activated = activateStoreItemInProgression(
            purchased,
            "theme-midnight"
        );

        expect(activated?.availableXp).toBe(150);
        expect(activated?.activeStoreItems.themes).toBe("theme-midnight");
    });

    it("can deactivate an active cosmetic without changing ownership or XP", () => {
        const active = {
            ...createDefaultProgression(),
            availableXp: 50,
            ownedStoreItemIds: ["cursor-effects-star-trail"],
            activeStoreItems: {
                ...createDefaultProgression().activeStoreItems,
                "cursor-effects": "cursor-effects-star-trail",
            },
        };
        const disabled = deactivateStoreItemInProgression(active, "cursor-effects-star-trail");
        expect(disabled?.activeStoreItems["cursor-effects"]).toBeNull();
        expect(disabled?.ownedStoreItemIds).toEqual(active.ownedStoreItemIds);
        expect(disabled?.availableXp).toBe(50);
    });

    it("records a collection badge once when its final item is purchased", () => {
        const collection = STORE_COLLECTIONS[0];
        const finalItemId = collection.itemIds[collection.itemIds.length - 1];
        if (!finalItemId) throw new Error("Expected collection item");
        const progression = {
            ...createDefaultProgression(),
            availableXp: 1000,
            ownedStoreItemIds: collection.itemIds.slice(0, -1),
        };
        const completed = purchaseStoreItemInProgression(progression, finalItemId);
        expect(completed?.completedCollectionIds).toContain(collection.id);
        expect(completed?.completedCollectionIds.filter((id) => id === collection.id)).toHaveLength(1);
        expect(parseProgressionData(JSON.stringify(completed)).completedCollectionIds).toContain(collection.id);
        expect(purchaseStoreItemInProgression(completed!, finalItemId)).toBeNull();
    });

    it("replaces the active item in the same category", () => {
        const purchased = {
            ...createDefaultProgression(),
            ownedStoreItemIds: ["theme-midnight", "theme-violet"],
            activeStoreItems: {
                ...createDefaultProgression().activeStoreItems,
                themes: "theme-midnight",
            },
        };

        const activated = activateStoreItemInProgression(
            purchased,
            "theme-violet"
        );

        expect(activated?.activeStoreItems.themes).toBe("theme-violet");
        expect(activated?.ownedStoreItemIds).toEqual([
            "theme-midnight",
            "theme-violet",
        ]);
    });

    it("preserves existing progression data when loading an older record", () => {
        const loaded = parseProgressionData(
            JSON.stringify({
                totalEarnedXp: 300,
                availableXp: 180,
                rewardedSessionIds: ["session-1"],
            })
        );

        expect(loaded.totalEarnedXp).toBe(300);
        expect(loaded.availableXp).toBe(180);
        expect(loaded.rewardedSessionIds).toEqual(["session-1"]);
        expect(loaded.ownedStoreItemIds).toEqual([]);
        expect(loaded.activeStoreItems.themes).toBeNull();
    });

    it("tolerates malformed records and migrates legacy ownership without losing XP", () => {
        expect(() => parseProgressionData("not-json")).not.toThrow();
        expect(parseProgressionData("not-json")).toEqual(createDefaultProgression());

        const migrated = parseProgressionData(JSON.stringify({
            totalEarnedXp: 2_400,
            availableXp: 875,
            rewardedSessionIds: ["legacy-session"],
            ownedStoreItemIds: ["background-aurora", "theme-midnight", "icon-celestial"],
            activeStoreItems: {
                backgrounds: "background-aurora",
                themes: "theme-midnight",
                icons: "icon-celestial",
            },
        }));

        expect(migrated.totalEarnedXp).toBe(2_400);
        expect(migrated.availableXp).toBe(875);
        expect(migrated.rewardedSessionIds).toEqual(["legacy-session"]);
        expect(migrated.ownedStoreItemIds).toEqual(["background-aurora", "theme-midnight", "icon-celestial"]);
        expect(migrated.activeStoreItems.backgrounds).toBe("background-aurora");
        expect(migrated.activeStoreItems.themes).toBe("theme-midnight");
        expect(migrated.activeStoreItems.icons).toBe("icon-celestial");
        expect(migrated.activeStoreItems["cursor-effects"]).toBeNull();
    });

    it("preserves ownership and active items after loading a stored record", () => {
        const storage = new MemoryStorage();
        const initialProgression = {
            ...createDefaultProgression(),
            totalEarnedXp: 300,
            availableXp: 300,
            rewardedSessionIds: ["session-1"],
        };
        const purchasedTheme = purchaseStoreItemInProgression(
            initialProgression,
            "theme-midnight"
        );
        if (!purchasedTheme) throw new Error("Expected theme purchase");

        const activatedTheme = activateStoreItemInProgression(
            purchasedTheme,
            "theme-midnight"
        );
        if (!activatedTheme) throw new Error("Expected theme activation");

        const purchasedBackground = purchaseStoreItemInProgression(
            activatedTheme,
            "background-aurora"
        );
        if (!purchasedBackground) throw new Error("Expected background purchase");

        const progression = activateStoreItemInProgression(
            purchasedBackground,
            "background-aurora"
        );
        if (!progression) throw new Error("Expected background activation");

        expect(
            persistProgressionBeforeCommit(progression, () => {}, storage)
        ).toBe(true);
        expect(storage.getItem(PROGRESSION_STORAGE_KEY)).not.toBeNull();

        const reloaded = loadProgression(storage);
        expect(reloaded).toEqual(progression);
        expect(reloaded.availableXp).toBe(120);
        expect(reloaded.totalEarnedXp).toBe(300);
        expect(reloaded.rewardedSessionIds).toEqual(["session-1"]);
        expect(isProgressionStoreItemOwned(reloaded, "theme-midnight")).toBe(
            true
        );
        expect(
            isProgressionStoreItemOwned(reloaded, "background-aurora")
        ).toBe(true);
        expect(isProgressionStoreItemActive(reloaded, "theme-midnight")).toBe(
            true
        );
        expect(
            isProgressionStoreItemActive(reloaded, "background-aurora")
        ).toBe(true);
        expect(isProgressionStoreItemActive(reloaded, "theme-violet")).toBe(
            false
        );
    });

    it("does not commit XP or ownership when localStorage persistence fails", () => {
        const currentProgression = {
            ...createDefaultProgression(),
            availableXp: 250,
        };
        const preparedPurchase = purchaseStoreItemInProgression(
            currentProgression,
            "theme-midnight"
        );
        if (!preparedPurchase) throw new Error("Expected prepared purchase");

        const failingStorage: Pick<ProgressionStorage, "setItem"> = {
            setItem: () => {
                throw new Error("Storage unavailable");
            },
        };
        let committedProgression = currentProgression;
        const errorSpy = vi
            .spyOn(console, "error")
            .mockImplementation(() => {});

        try {
            expect(
                persistProgressionBeforeCommit(
                    preparedPurchase,
                    (data) => {
                        committedProgression = data;
                    },
                    failingStorage
                )
            ).toBe(false);
            expect(committedProgression).toBe(currentProgression);
            expect(committedProgression.availableXp).toBe(250);
            expect(committedProgression.ownedStoreItemIds).toEqual([]);
        } finally {
            errorSpy.mockRestore();
        }
    });
});
