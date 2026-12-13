import type { StoreCategory, StoreItem } from "../data/storeItems";

export type StoreItemStatus = "available" | "owned" | "active";

export function getStoreItemStatus(
    isOwned: boolean,
    isActive: boolean
): StoreItemStatus {
    if (!isOwned) return "available";
    return isActive ? "active" : "owned";
}

export function getStoreItemsByCategory(
    items: readonly StoreItem[],
    category: StoreCategory
): StoreItem[] {
    return items.filter((item) => item.category === category);
}

export function isStoreItemAffordable(
    availableXp: number,
    price: number
): boolean {
    return Number.isFinite(availableXp) && availableXp >= price;
}
