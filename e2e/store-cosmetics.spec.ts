import { expect, test } from "@playwright/test";
import { STORE_COLLECTIONS, STORE_CATEGORY_LABELS } from "../src/data/storeCatalogExtensions";
import { STORE_ITEMS } from "../src/data/storeItems";

async function seedProgression(page: import("@playwright/test").Page, data: Record<string, unknown>) {
  await page.goto("/");
  await page.evaluate((progression) => localStorage.setItem("taskflow-progression", JSON.stringify(progression)), {
    totalEarnedXp: 0,
    availableXp: 12000,
    rewardedSessionIds: [],
    ownedStoreItemIds: [],
    activeStoreItems: {},
    completedCollectionIds: [],
    ...data,
  });
}

test("each new cosmetic category has five purchasable products with rarity artwork", async ({ page }) => {
  await seedProgression(page, {});
  await page.goto("/store");

  for (const category of ["cursor-effects", "profile-backgrounds", "card-styles", "task-labels", "xp-effects", "special-badges"] as const) {
    await page.getByRole("button", { name: STORE_CATEGORY_LABELS[category].en }).click();
    await expect(page.locator(".store-item-card")).toHaveCount(5);
    await expect(page.locator(".store-item-card .store-item-status--legendary")).toHaveCount(1);
    await expect(page.locator(".store-item-card .cosmetic-art svg").first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Buy", exact: true })).toHaveCount(5);
    const viewport = await page.evaluate(() => ({ width: window.innerWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(viewport.scrollWidth).toBeLessThanOrEqual(viewport.width);
    for (const item of STORE_ITEMS.filter((candidate) => candidate.category === category)) {
      const card = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: item.name.en, exact: true }) });
      await expect(card.locator(".cosmetic-art")).toHaveAttribute("data-artwork-key", item.visualKey!);
      expect(await card.locator(".cosmetic-art__motif path, .cosmetic-art__motif circle, .cosmetic-art__motif rect, .cosmetic-art__motif ellipse").count()).toBeGreaterThan(0);
      await expect(card.locator(".store-item-collection")).toContainText(STORE_COLLECTIONS.find((collection) => collection.id === item.collectionId)!.name.en);
    }
  }
});

test("browser purchase rejects insufficient XP, deducts once, and persists ownership", async ({ page }) => {
  await seedProgression(page, { availableXp: 99 });
  await page.goto("/store");
  const midnight = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: "Midnight", exact: true }) });
  await midnight.getByRole("button", { name: "Buy", exact: true }).click();
  await expect(page.getByRole("alert")).toContainText("Not enough XP");
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").availableXp)).toBe(99);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").ownedStoreItemIds)).not.toContain("theme-midnight");

  await page.evaluate(() => {
    const progression = JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}");
    progression.availableXp = 100;
    localStorage.setItem("taskflow-progression", JSON.stringify(progression));
  });
  await page.reload();
  const refreshedMidnight = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: "Midnight", exact: true }) });
  await refreshedMidnight.getByRole("button", { name: "Buy", exact: true }).click();
  await expect(page.getByRole("button", { name: "Activate now", exact: true })).toBeVisible();
  await expect(refreshedMidnight.getByRole("button", { name: "Buy", exact: true })).toHaveCount(0);
  const purchased = await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}"));
  expect(purchased.availableXp).toBe(0);
  expect(purchased.totalEarnedXp).toBe(0);
  expect(purchased.ownedStoreItemIds).toContain("theme-midnight");
  await page.reload();
  const persistedMidnight = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: "Midnight", exact: true }) });
  await expect(persistedMidnight.getByRole("button", { name: "Activate", exact: true })).toBeVisible();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").availableXp)).toBe(0);
});

test("rarity, ownership, and collection filters update the product list", async ({ page }) => {
  await seedProgression(page, {});
  await page.goto("/store");
  await page.getByRole("button", { name: "Cursor Effects" }).click();
  await expect(page.locator(".store-item-card")).toHaveCount(5);
  await page.getByLabel("Filter by rarity").selectOption("rare");
  await expect(page.locator(".store-item-card")).toHaveCount(2);
  await page.getByLabel("Filter by collection").selectOption("crystal");
  await expect(page.locator(".store-item-card")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Star Trail", exact: true })).toBeVisible();
  await page.getByLabel("Filter by ownership").selectOption("owned");
  await expect(page.locator(".store-item-card")).toHaveCount(0);
  await page.getByLabel("Filter by ownership").selectOption("all");
  await page.getByLabel("Filter by rarity").selectOption("all");
  await page.getByRole("button", { name: /Astral Collection/ }).click();
  await expect(page.locator(".store-item-card")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "Soft Dust", exact: true })).toBeVisible();
});

test("profile frames can be purchased, equipped, disabled, and persisted", async ({ page }) => {
  await seedProgression(page, {});
  await page.goto("/store");
  await page.getByRole("button", { name: "Profile Decorations" }).click();

  const frame = page.locator("article").filter({ has: page.getByRole("heading", { name: "Crystal Frame" }) });
  await frame.getByRole("button", { name: "Buy" }).click();
  await page.getByRole("button", { name: "Activate now" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").activeStoreItems["profile-decorations"])).toBe("decoration-crystal-frame");

  await page.goto("/profile");
  await expect(page.locator(".profile-avatar-frame--crystal-frame")).toBeVisible();
  await expect(page.getByText("Crystal Frame", { exact: true }).first()).toBeVisible();
  await page.reload();
  await expect(page.locator(".profile-avatar-frame--crystal-frame")).toBeVisible();

  await page.goto("/store");
  await page.getByRole("button", { name: "Profile Decorations" }).click();
  await frame.getByRole("button", { name: "Disable" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").activeStoreItems["profile-decorations"])).toBeNull();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").ownedStoreItemIds)).toContain("decoration-crystal-frame");
});

test("each of the four profile frames renders its own ornament and can return to default", async ({ page }) => {
  const frames = [
    ["decoration-crystal-frame", "Crystal Frame", "crystal-frame"],
    ["decoration-forest-frame", "Forest Frame", "forest-frame"],
    ["decoration-celestial-frame", "Celestial Frame", "celestial-frame"],
    ["decoration-dragon-frame", "Dragon Frame", "dragon-frame"],
  ] as const;
  await seedProgression(page, { ownedStoreItemIds: frames.map(([id]) => id) });

  for (const [, title, visualKey] of frames) {
    await page.goto("/store");
    await page.getByRole("button", { name: "Profile Decorations" }).click();
    const frame = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: title, exact: true }) });
    await frame.getByRole("button", { name: "Activate", exact: true }).click();
    await page.goto("/profile");
    const profileFrame = page.locator(`.profile-avatar-frame--${visualKey}`);
    await expect(profileFrame).toBeVisible();
    await expect(profileFrame.locator(".profile-frame-artwork")).toBeVisible();
    await page.reload();
    await expect(profileFrame).toBeVisible();
  }

  await page.goto("/store");
  await page.getByRole("button", { name: "Profile Decorations" }).click();
  const dragon = page.locator(".store-item-card").filter({ has: page.getByRole("heading", { name: "Dragon Frame", exact: true }) });
  await dragon.getByRole("button", { name: "Disable" }).click();
  await page.goto("/profile");
  await expect(page.locator(".profile-avatar-frame")).not.toHaveClass(/--dragon-frame/);
});

test("try-on preview traps focus without changing equipped cosmetics", async ({ page }) => {
  await seedProgression(page, {
    ownedStoreItemIds: ["background-aurora"],
    activeStoreItems: { backgrounds: "background-aurora" },
  });
  await page.goto("/store");
  await page.getByRole("button", { name: "Profile Backgrounds" }).click();
  const galaxy = page.locator("article").filter({ has: page.getByRole("heading", { name: "Galaxy" }) });
  const previewOpener = galaxy.getByRole("button", { name: "Try preview" });
  const cardArtworkKey = await galaxy.locator(".cosmetic-art").getAttribute("data-artwork-key");
  await previewOpener.click();
  const dialog = page.getByRole("dialog", { name: "Galaxy" });
  await expect(dialog).toBeVisible();
  await expect(dialog.locator(".cosmetic-art")).toHaveAttribute("data-artwork-key", cardArtworkKey!);
  const dialogBox = await dialog.boundingBox();
  const viewport = page.viewportSize();
  expect(dialogBox).not.toBeNull();
  expect(dialogBox!.x).toBeGreaterThanOrEqual(0);
  expect(dialogBox!.x + dialogBox!.width).toBeLessThanOrEqual(viewport!.width);
  await expect(dialog.getByText("This try-on preview does not change your active cosmetics.")).toBeVisible();
  const beforePreview = await page.evaluate(() => {
    const data = JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}");
    return { xp: data.availableXp, owned: data.ownedStoreItemIds, active: data.activeStoreItems };
  });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(previewOpener).toBeFocused();
  const progression = await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}"));
  expect({ xp: progression.availableXp, owned: progression.ownedStoreItemIds, active: progression.activeStoreItems }).toEqual(beforePreview);
  expect(progression.activeStoreItems.backgrounds).toBe("background-aurora");
});

test("independent cosmetics stay equipped together on Profile and Tasks", async ({ page }) => {
  const activeStoreItems = {
    themes: "theme-midnight",
    backgrounds: "background-aurora",
    icons: null,
    "profile-decorations": null,
    "cursor-effects": "cursor-effects-star-trail",
    "profile-backgrounds": "profile-backgrounds-galaxy",
    "card-styles": "card-styles-quiet-glass",
    "task-labels": "task-labels-linen-labels",
    "xp-effects": "xp-effects-starfall",
    "special-badges": null,
  };
  await seedProgression(page, {
    ownedStoreItemIds: Object.values(activeStoreItems).filter((id): id is string => id !== null),
    activeStoreItems,
  });
  await page.goto("/profile");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "theme-midnight");
  await expect(page.locator("html")).toHaveAttribute("data-background", "background-aurora");
  await expect(page.locator(".profile-hero")).toHaveClass(/profile-card-style--glass/);
  await expect(page.locator(".profile-hero .cosmetic-art")).toHaveAttribute("data-artwork-key", "galaxy");

  await page.goto("/tasks");
  await expect(page.locator(".task-card").first()).toHaveClass(/task-card--skin-glass/);
  await expect(page.locator(".task-card").first()).toHaveClass(/task-card--labels-linen/);
  await page.reload();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}"));
  expect(stored.activeStoreItems).toMatchObject(activeStoreItems);
});

test("completing a collection stores its badge reward and shows it in Profile and Badges", async ({ page }) => {
  const collection = STORE_COLLECTIONS[0];
  const finalId = collection.itemIds[collection.itemIds.length - 1];
  const finalItem = STORE_ITEMS.find((item) => item.id === finalId);
  if (!finalItem) throw new Error("The collection completion item is missing from the store catalog");
  await seedProgression(page, { ownedStoreItemIds: collection.itemIds.slice(0, -1), availableXp: 12000 });
  await page.goto("/store");
  await page.getByRole("button", { name: STORE_CATEGORY_LABELS[finalItem.category].en }).click();
  const card = page.locator("article").filter({ has: page.getByRole("heading", { name: finalItem.name.en }) });
  await card.getByRole("button", { name: "Buy" }).click();

  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").completedCollectionIds)).toContain(collection.id);
  await page.goto("/badges");
  await page.getByRole("button", { name: "Collections" }).click();
  const earnedBadge = page.locator(".badge-card.is-earned").filter({ hasText: collection.name.en });
  await expect(earnedBadge).toBeVisible();
  await page.goto("/profile");
  await expect(page.getByRole("heading", { name: "Completed collections" })).toBeVisible();
  await expect(page.locator(".profile-collections__list")).toContainText(collection.name.en);
});

test("cursor and XP cosmetics are inventory-controlled and respect reduced motion", async ({ page, isMobile }) => {
  test.skip(isMobile, "The cursor trail is intentionally disabled on touch screens.");
  await page.addInitScript(() => {
    if (localStorage.getItem("taskflow-progression")) return;
    localStorage.setItem("taskflow-progression", JSON.stringify({
      totalEarnedXp: 0,
      availableXp: 12000,
      rewardedSessionIds: [],
      ownedStoreItemIds: ["cursor-effects-star-trail", "xp-effects-starfall"],
      activeStoreItems: { "cursor-effects": "cursor-effects-star-trail", "xp-effects": "xp-effects-starfall" },
      completedCollectionIds: [],
    }));
  });
  await page.goto("/");
  await page.evaluate(() => new Promise<void>(resolve => requestAnimationFrame(() => resolve())));
  await page.mouse.move(180, 170);
  await expect.poll(async () => {
    await page.mouse.move(200, 190);
    return page.locator(".cursor-effect-layer").count();
  }).toBe(1);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.mouse.move(240, 205);
  await expect(page.locator(".cursor-effect-layer")).toHaveCount(0);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/store");
  await page.getByRole("button", { name: "Cursor Effects" }).click();
  const starTrail = page.locator("article").filter({ has: page.getByRole("heading", { name: "Star Trail" }) });
  await starTrail.getByRole("button", { name: "Disable" }).click();
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}").activeStoreItems["cursor-effects"])).toBeNull();
  await page.goto("/");
  await page.mouse.move(260, 225);
  await expect(page.locator(".cursor-effect-layer")).toHaveCount(0);
  await page.goto("/profile");
  await expect(page.locator(".profile-equipped__list")).not.toContainText("Star Trail");
  await expect(page.locator(".profile-equipped__list")).toContainText("Starfall");
});

test("XP effect appears after a completed focus session awards XP", async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem("taskflow-progression", JSON.stringify({
      totalEarnedXp: 0,
      availableXp: 0,
      rewardedSessionIds: [],
      ownedStoreItemIds: ["xp-effects-starfall"],
      activeStoreItems: { "xp-effects": "xp-effects-starfall" },
      completedCollectionIds: [],
    }));
    localStorage.setItem("focus-settings", JSON.stringify({
      mode: "custom", workMinutes: 1, shortBreakMinutes: 1, longBreakMinutes: 1,
      isWorkSession: true, secondsLeft: 1, cycleCount: 0,
      soundType: "none", ambientVolume: 0, bgSoundOn: false, youtubeUrl: "",
    }));
    localStorage.setItem("focus-completed-pomodoros", "[]");
  });

  await page.goto("/focus");
  await page.getByRole("button", { name: "Start" }).click();
  await page.clock.fastForward(1_100);

  await expect(page.locator(".xp-effect-layer")).toBeVisible();
  const progression = await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}"));
  expect(progression.totalEarnedXp).toBeGreaterThan(0);
});

test("XP is still awarded while an unequipped XP cosmetic stays silent", async ({ page }) => {
  await page.clock.install();
  await page.addInitScript(() => {
    localStorage.setItem("taskflow-progression", JSON.stringify({
      totalEarnedXp: 0,
      availableXp: 0,
      rewardedSessionIds: [],
      ownedStoreItemIds: ["xp-effects-starfall"],
      activeStoreItems: { "xp-effects": null },
      completedCollectionIds: [],
    }));
    localStorage.setItem("focus-settings", JSON.stringify({
      mode: "custom", workMinutes: 1, shortBreakMinutes: 1, longBreakMinutes: 1,
      isWorkSession: true, secondsLeft: 1, cycleCount: 0,
      soundType: "none", ambientVolume: 0, bgSoundOn: false, youtubeUrl: "",
    }));
    localStorage.setItem("focus-completed-pomodoros", "[]");
  });

  await page.goto("/focus");
  await page.getByRole("button", { name: "Start" }).click();
  await page.clock.fastForward(1_100);

  await expect(page.locator(".xp-effect-layer")).toHaveCount(0);
  const progression = await page.evaluate(() => JSON.parse(localStorage.getItem("taskflow-progression") ?? "{}"));
  expect(progression.totalEarnedXp).toBeGreaterThan(0);
});
