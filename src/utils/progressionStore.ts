import {
    STORE_ITEMS,
    type StoreCategory,
} from "../data/storeItems";

export const PROGRESSION_STORAGE_KEY = "taskflow-progression";

export interface ActiveStoreItems {
    themes: string | null;
    backgrounds: string | null;
    icons: string | null;
    "profile-decorations": string | null;
}

export interface ProgressionData {
    totalEarnedXp: number;
    availableXp: number;
    rewardedSessionIds: string[];
    ownedStoreItemIds: string[];
    activeStoreItems: ActiveStoreItems;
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
];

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
        },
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

    return {
        ...progression,
        availableXp: progression.availableXp - item.price,
        ownedStoreItemIds: [...progression.ownedStoreItemIds, itemId],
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
