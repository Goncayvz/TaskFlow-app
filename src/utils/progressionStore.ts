import {
    STORE_ITEMS,
    type StoreCollectionId,
    type StoreCategory,
} from "../data/storeItems";
import { STORE_COLLECTIONS } from "../data/storeCatalogExtensions";

export const PROGRESSION_STORAGE_KEY = "taskflow-progression";

export interface ActiveStoreItems {
    themes: string | null;
    backgrounds: string | null;
    icons: string | null;
    "profile-decorations": string | null;
    "cursor-effects": string | null;
    "profile-backgrounds": string | null;
    "card-styles": string | null;
    "task-labels": string | null;
    "xp-effects": string | null;
    "special-badges": string | null;
}

export interface ProgressionData {
    totalEarnedXp: number;
    availableXp: number;
    rewardedSessionIds: string[];
    ownedStoreItemIds: string[];
    activeStoreItems: ActiveStoreItems;
    completedCollectionIds: StoreCollectionId[];
}

export interface ProgressionStorage {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
}

const STORE_CATEGORIES: StoreCategory[] = [
    "themes",
    "backgrounds",
    "icons",
    "profile-decorations",
    "cursor-effects",
    "profile-backgrounds",
    "card-styles",
    "task-labels",
    "xp-effects",
    "special-badges",
];

const COLLECTION_IDS = new Set(STORE_COLLECTIONS.map((collection) => collection.id));

const STORE_ITEM_IDS = new Set(STORE_ITEMS.map((item) => item.id));

export function createDefaultProgression(): ProgressionData {
    return {
        totalEarnedXp: 0,
        availableXp: 0,
        rewardedSessionIds: [],
        ownedStoreItemIds: [],
        activeStoreItems: {
            themes: null,
            backgrounds: null,
            icons: null,
            "profile-decorations": null,
            "cursor-effects": null,
            "profile-backgrounds": null,
            "card-styles": null,
            "task-labels": null,
            "xp-effects": null,
            "special-badges": null,
        },
        completedCollectionIds: [],
    };
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonNegativeFiniteNumber(value: unknown): value is number {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

function normalizeOwnedStoreItemIds(value: unknown): string[] {
    if (!Array.isArray(value)) return [];

    return [
        ...new Set(
            value.filter(
                (itemId): itemId is string =>
                    typeof itemId === "string" && STORE_ITEM_IDS.has(itemId)
            )
        ),
    ];
}

function normalizeActiveStoreItems(
    value: unknown,
    ownedStoreItemIds: string[]
): ActiveStoreItems {
    const activeStoreItems = createDefaultProgression().activeStoreItems;
    if (!isRecord(value)) return activeStoreItems;

    for (const category of STORE_CATEGORIES) {
        const itemId = value[category];
        if (
            typeof itemId !== "string" ||
            !ownedStoreItemIds.includes(itemId)
        ) {
            continue;
        }

        const item = STORE_ITEMS.find((storeItem) => storeItem.id === itemId);
        if (item?.category === category) {
            activeStoreItems[category] = itemId;
        }
    }

    return activeStoreItems;
}

export function parseProgressionData(serializedData: string | null): ProgressionData {
    if (serializedData === null) return createDefaultProgression();

    try {
        const parsed: unknown = JSON.parse(serializedData);
        if (!isRecord(parsed)) return createDefaultProgression();

        if (
            !isNonNegativeFiniteNumber(parsed.totalEarnedXp) ||
            !isNonNegativeFiniteNumber(parsed.availableXp)
        ) {
            return createDefaultProgression();
        }

        const ownedStoreItemIds = normalizeOwnedStoreItemIds(
            parsed.ownedStoreItemIds
        );
        const recordedCollectionIds = Array.isArray(parsed.completedCollectionIds)
            ? [...new Set(parsed.completedCollectionIds.filter(
                (collectionId): collectionId is StoreCollectionId =>
                    typeof collectionId === "string" && COLLECTION_IDS.has(collectionId as StoreCollectionId)
            ))]
            : [];
        const completedCollectionIds = new Set<StoreCollectionId>(recordedCollectionIds);
        for (const collection of STORE_COLLECTIONS) {
            if (collection.itemIds.every((itemId) => ownedStoreItemIds.includes(itemId))) {
                completedCollectionIds.add(collection.id);
            }
        }

        return {
            totalEarnedXp: parsed.totalEarnedXp,
            availableXp: parsed.availableXp,
            rewardedSessionIds:
                Array.isArray(parsed.rewardedSessionIds) &&
                parsed.rewardedSessionIds.every(
                    (sessionId) => typeof sessionId === "string"
                )
                    ? parsed.rewardedSessionIds
                    : [],
            ownedStoreItemIds,
            activeStoreItems: normalizeActiveStoreItems(
                parsed.activeStoreItems,
                ownedStoreItemIds
            ),
            completedCollectionIds: [...completedCollectionIds],
        };
    } catch {
        return createDefaultProgression();
    }
}

export function loadProgression(
    storage?: Pick<ProgressionStorage, "getItem">
): ProgressionData {
    try {
        const storedData = (storage ?? localStorage).getItem(
            PROGRESSION_STORAGE_KEY
        );
        return parseProgressionData(storedData);
    } catch {
        return createDefaultProgression();
    }
}

export function persistProgression(
    data: ProgressionData,
    storage?: Pick<ProgressionStorage, "setItem">
): boolean {
    try {
        (storage ?? localStorage).setItem(
            PROGRESSION_STORAGE_KEY,
            JSON.stringify(data)
        );
        return true;
    } catch (error) {
        console.error("Progression data could not be saved:", error);
        return false;
    }
}

export function persistProgressionBeforeCommit(
    data: ProgressionData,
    commit: (persistedData: ProgressionData) => void,
    storage?: Pick<ProgressionStorage, "setItem">
): boolean {
    if (!persistProgression(data, storage)) return false;

    commit(data);
    return true;
}

export function purchaseStoreItemInProgression(
    progression: ProgressionData,
    itemId: string
): ProgressionData | null {
    const item = STORE_ITEMS.find((storeItem) => storeItem.id === itemId);

    if (
        !item ||
        !Number.isInteger(item.price) ||
        item.price <= 0 ||
        progression.ownedStoreItemIds.includes(itemId) ||
        progression.availableXp < item.price
    ) {
        return null;
    }

    const ownedStoreItemIds = [...progression.ownedStoreItemIds, itemId];
    const completedCollectionIds = new Set(progression.completedCollectionIds);
    for (const collection of STORE_COLLECTIONS) {
        if (collection.itemIds.every((collectionItemId) => ownedStoreItemIds.includes(collectionItemId))) {
            completedCollectionIds.add(collection.id);
        }
    }

    return {
        ...progression,
        availableXp: progression.availableXp - item.price,
        ownedStoreItemIds,
        completedCollectionIds: [...completedCollectionIds],
    };
}

export function deactivateStoreItemInProgression(
    progression: ProgressionData,
    itemId: string
): ProgressionData | null {
    const item = STORE_ITEMS.find((storeItem) => storeItem.id === itemId);
    if (!item || !progression.ownedStoreItemIds.includes(itemId)) return null;
    if (progression.activeStoreItems[item.category] !== itemId) return progression;

    return {
        ...progression,
        activeStoreItems: { ...progression.activeStoreItems, [item.category]: null },
    };
}

export function activateStoreItemInProgression(
    progression: ProgressionData,
    itemId: string
): ProgressionData | null {
    const item = STORE_ITEMS.find((storeItem) => storeItem.id === itemId);

    if (!item || !progression.ownedStoreItemIds.includes(itemId)) {
        return null;
    }

    if (progression.activeStoreItems[item.category] === itemId) {
        return progression;
    }

    return {
        ...progression,
        activeStoreItems: {
            ...progression.activeStoreItems,
            [item.category]: itemId,
        },
    };
}

export function isProgressionStoreItemOwned(
    progression: ProgressionData,
    itemId: string
): boolean {
    return progression.ownedStoreItemIds.includes(itemId);
}

export function isProgressionStoreItemActive(
    progression: ProgressionData,
    itemId: string
): boolean {
    const item = STORE_ITEMS.find((storeItem) => storeItem.id === itemId);
    return item !== undefined && progression.activeStoreItems[item.category] === itemId;
}
