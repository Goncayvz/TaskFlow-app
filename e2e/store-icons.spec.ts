import { expect, test } from "@playwright/test";
import { NEW_ICON_ITEMS } from "../src/data/storeCatalogExtensions";
import { STORE_ITEMS } from "../src/data/storeItems";

async function seedProgression(page: import("@playwright/test").Page) {
  await page.goto("/");
  await page.evaluate(() => localStorage.setItem("taskflow-progression", JSON.stringify({
    totalEarnedXp: 12000,
    availableXp: 12000,
    rewardedSessionIds: [],
    ownedStoreItemIds: [],
    activeStoreItems: {},
    completedCollectionIds: [],
  })));
}

test("all new icon illustrations match their large preview across desktop and mobile", async ({ page }) => {
  await seedProgression(page);
  await page.goto("/store");
  await page.getByRole("button", { name: "Icons" }).click();

  await expect(page.locator(".store-item-card")).toHaveCount(17);
  const initialState = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}");
    return { availableXp: state.availableXp, ownedStoreItemIds: state.ownedStoreItemIds, activeStoreItems: state.activeStoreItems };
  });

  for (const item of NEW_ICON_ITEMS) {
    const card = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: item.name.en, exact: true }) });
    await expect(card.locator(".cosmetic-art")).toHaveAttribute("data-artwork-key", item.visualKey!);
    await expect(card.locator(".cosmetic-art__icon-glyph")).toHaveAttribute("data-icon-key", item.visualKey!);
    await expect(card.locator(".cosmetic-art__icon-glyph path, .cosmetic-art__icon-glyph circle").first()).toBeVisible();
    await expect(card.locator(".store-item-collection")).not.toBeEmpty();

    await card.getByRole("button", { name: "Try preview" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog.getByRole("heading", { name: item.name.en })).toBeVisible();
    await expect(dialog.locator(".cosmetic-art")).toHaveAttribute("data-artwork-key", item.visualKey!);
    await expect(dialog.locator(".cosmetic-art__icon-glyph")).toHaveAttribute("data-icon-key", item.visualKey!);
    await expect(dialog.getByText(item.description.en, { exact: true })).toBeVisible();
    await expect(dialog.getByRole("button", { name: `Buy · ${item.price} XP` })).toBeVisible();
    await expect(dialog.locator(".store-rarity-label")).toContainText(item.rarity!.charAt(0).toUpperCase() + item.rarity!.slice(1));
    await expect(dialog.locator(".store-preview-hint")).toContainText("does not change your active cosmetics");
    await dialog.getByRole("button", { name: "Close preview" }).click();
  }

  const afterPreview = await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}");
    return { availableXp: state.availableXp, ownedStoreItemIds: state.ownedStoreItemIds, activeStoreItems: state.activeStoreItems };
  });
  expect(afterPreview).toEqual(initialState);

  const crescent = NEW_ICON_ITEMS.find(({ id }) => id === "icon-astral-moon")!;
  const crescentCard = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: crescent.name.en, exact: true }) });
  await crescentCard.getByRole("button", { name: "Buy", exact: true }).click();
  await expect(crescentCard.getByRole("button", { name: "Buy", exact: true })).toHaveCount(0);
  const postPurchase = await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}"));
  expect(postPurchase.availableXp).toBe(initialState.availableXp - crescent.price);
  expect(postPurchase.ownedStoreItemIds).toContain(crescent.id);
  await page.getByRole("button", { name: "Activate now" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").activeStoreItems.icons)).toBe(crescent.id);

  await page.goto("/profile");
  await expect(page.locator(`.profile-avatar-frame [data-icon-key="${crescent.visualKey}"]`)).toBeVisible();
  await page.reload();
  await expect(page.locator(`.profile-avatar-frame [data-icon-key="${crescent.visualKey}"]`)).toBeVisible();

  await page.goto("/store");
  await page.getByRole("button", { name: "Icons" }).click();
  const ownedCrescent = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: crescent.name.en, exact: true }) });
  await ownedCrescent.getByRole("button", { name: "Disable" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").activeStoreItems.icons)).toBeNull();
  const finalState = await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}"));
  expect(finalState.ownedStoreItemIds).toContain(crescent.id);
  expect(finalState.availableXp).toBe(initialState.availableXp - crescent.price);
});

test("legacy icon products remain listed and icon store does not overflow the viewport", async ({ page }) => {
  await seedProgression(page);
  await page.goto("/store");
  await page.getByRole("button", { name: "Icons" }).click();

  for (const id of ["icon-celestial", "icon-nature"]) {
    const item = STORE_ITEMS.find((storeItem) => storeItem.id === id)!;
    await expect(page.getByRole("heading", { name: item.name.en, exact: true })).toBeVisible();
  }
  const dimensions = await page.evaluate(() => ({ viewport: document.documentElement.clientWidth, document: document.documentElement.scrollWidth }));
  expect(dimensions.document).toBeLessThanOrEqual(dimensions.viewport);
});
