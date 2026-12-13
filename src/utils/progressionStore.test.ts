import { describe, expect, it, vi } from "vitest";
import { STORE_ITEMS, type StoreCategory } from "../data/storeItems";
import {
    activateStoreItemInProgression,
    createDefaultProgression,
    isProgressionStoreItemActive,
    isProgressionStoreItemOwned,
    loadProgression,
    parseProgressionData,
    persistProgressionBeforeCommit,
    purchaseStoreItemInProgression,
    PROGRESSION_STORAGE_KEY,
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
    it("keeps eight paid items with two items in each category", () => {
        const categories: StoreCategory[] = [
            "themes",
            "backgrounds",
            "icons",
            "profile-decorations",
        ];

        expect(STORE_ITEMS).toHaveLength(8);
        expect(STORE_ITEMS.every((item) => item.price > 0)).toBe(true);
        for (const category of categories) {
            expect(
                STORE_ITEMS.filter((item) => item.category === category)
            ).toHaveLength(2);
        }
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
