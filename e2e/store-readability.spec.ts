import { expect, test } from "@playwright/test";

const themes = [
  "theme-midnight", "theme-violet", "theme-abyssal", "theme-steampunk",
  "theme-atlantis", "theme-alchemist", "theme-eldergrove", "theme-crystal-cave",
  "theme-dragon-realm", "theme-enchanted-library", "theme-moon-palace",
  "theme-astral-observatory",
];

test("store panels and preview modal stay opaque and readable across every theme", async ({ page }) => {
  test.setTimeout(60_000);

  for (const themeId of themes) {
    await page.goto("/");
    await page.evaluate(({ theme, extraOwnedTheme }) => {
      localStorage.setItem("taskflow-progression", JSON.stringify({
        totalEarnedXp: 1200,
        availableXp: 1200,
        rewardedSessionIds: [],
        ownedStoreItemIds: [theme, extraOwnedTheme],
        activeStoreItems: { themes: theme, backgrounds: null },
        completedCollectionIds: [],
      }));
    }, { theme: themeId, extraOwnedTheme: themeId === "theme-violet" ? "theme-midnight" : "theme-violet" });
    await page.goto("/store");

    const firstCard = page.locator(".store-item-card").first();
    await expect(firstCard).toBeVisible();
    await page.getByRole("button", { name: "Backgrounds", exact: true }).hover();
    const cardReadability = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable for color checks");

      const rgba = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue, alpha] = context.getImageData(0, 0, 1, 1).data;
        return [red, green, blue, alpha / 255] as const;
      };
      const composite = (front: ReturnType<typeof rgba>, back: ReturnType<typeof rgba>) => {
        const alpha = front[3] + back[3] * (1 - front[3]);
        return [
          (front[0] * front[3] + back[0] * back[3] * (1 - front[3])) / alpha,
          (front[1] * front[3] + back[1] * back[3] * (1 - front[3])) / alpha,
          (front[2] * front[3] + back[2] * back[3] * (1 - front[3])) / alpha,
          alpha,
        ] as const;
      };
      const luminance = ([red, green, blue]: ReturnType<typeof rgba>) => {
        const linear = [red, green, blue].map((value) => {
          const normalized = value / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
      };
      const contrast = (foreground: string, background: string) => {
        const backdrop = rgba(getComputedStyle(document.documentElement).getPropertyValue("--theme-sidebar-surface").trim());
        const bg = composite(rgba(background), backdrop);
        const fg = rgba(foreground);
        const lighter = Math.max(luminance(fg), luminance(bg));
        const darker = Math.min(luminance(fg), luminance(bg));
        return (lighter + 0.05) / (darker + 0.05);
      };
      const style = (selector: string) => {
        const element = document.querySelector<HTMLElement>(selector);
        if (!element) throw new Error(`Missing store element: ${selector}`);
        return getComputedStyle(element);
      };
      const card = style(".store-item-card");
      const category = style('.store-category-button[aria-pressed="true"]');
      const collection = style(".store-collection-card");
      const filters = style(".store-filters");
      const select = style(".store-filter-control select");
      const title = style(".store-item-title");
      const description = style(".store-item-card .store-item-description");
      const itemCollection = style(".store-item-collection");
      const price = style(".store-item-price");
      const categoryName = style('.store-category-button[aria-pressed="true"]');
      const collectionCount = style(".store-collection-card__count");
      const collectionName = style(".store-collection-card__name");
      const filterLabel = style(".store-filters .store-filter-control");
      const commonStatus = style(".store-item-status--rare");
      const activeStatus = style(".store-item-status--active");
      const ownedStatus = style(".store-item-status--owned");
      const activeControl = style(".store-item-card .store-action-button--reset");
      const ownedControl = style(".store-item-card .store-action-button--activate");
      const hoveredCategory = style('.store-category-button[aria-pressed="false"]:hover');

      return {
        surfaceAlpha: rgba(card.backgroundColor)[3],
        categoryAlpha: rgba(category.backgroundColor)[3],
        collectionAlpha: rgba(collection.backgroundColor)[3],
        filtersAlpha: rgba(filters.backgroundColor)[3],
        selectAlpha: rgba(select.backgroundColor)[3],
        hoveredCategoryAlpha: rgba(hoveredCategory.backgroundColor)[3],
        titleContrast: contrast(title.color, card.backgroundColor),
        descriptionContrast: contrast(description.color, card.backgroundColor),
        itemCollectionContrast: contrast(itemCollection.color, card.backgroundColor),
        priceContrast: contrast(price.color, card.backgroundColor),
        categoryContrast: contrast(categoryName.color, categoryName.backgroundColor),
        collectionContrast: contrast(collectionCount.color, collection.backgroundColor),
        collectionNameContrast: contrast(collectionName.color, collection.backgroundColor),
        filterLabelContrast: contrast(filterLabel.color, filters.backgroundColor),
        filterSelectContrast: contrast(select.color, select.backgroundColor),
        statusContrast: contrast(commonStatus.color, commonStatus.backgroundColor),
        activeStatusContrast: contrast(activeStatus.color, activeStatus.backgroundColor),
        ownedStatusContrast: contrast(ownedStatus.color, ownedStatus.backgroundColor),
        activeControlContrast: contrast(activeControl.color, activeControl.backgroundColor),
        ownedControlContrast: contrast(ownedControl.color, ownedControl.backgroundColor),
      };
    });

    expect(cardReadability.surfaceAlpha, `${themeId}: card surface`).toBeGreaterThanOrEqual(0.9);
    expect(cardReadability.categoryAlpha, `${themeId}: category surface`).toBeGreaterThanOrEqual(0.9);
    expect(cardReadability.collectionAlpha, `${themeId}: collection surface`).toBeGreaterThanOrEqual(0.9);
    expect(cardReadability.filtersAlpha, `${themeId}: filter panel`).toBeGreaterThanOrEqual(0.9);
    expect(cardReadability.selectAlpha, `${themeId}: filter select`).toBeGreaterThanOrEqual(0.9);
    expect(cardReadability.hoveredCategoryAlpha, `${themeId}: hovered category`).toBeGreaterThanOrEqual(0.9);
    for (const [label, ratio] of Object.entries(cardReadability).filter(([key]) => key.endsWith("Contrast"))) {
      expect(ratio, `${themeId}: ${label}`).toBeGreaterThanOrEqual(4.5);
    }

    const disabledPurchase = page.locator(".store-item-card .store-action-button--purchase").first();
    await disabledPurchase.evaluate((button) => { (button as HTMLButtonElement).disabled = true; });
    const disabledReadability = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext("2d");
      const button = document.querySelector<HTMLElement>(".store-action-button--purchase:disabled");
      if (!context || !button) throw new Error("Disabled purchase control is missing");
      const rgba = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue, opacity] = context.getImageData(0, 0, 1, 1).data;
        return [red, green, blue, opacity / 255] as const;
      };
      const luminance = ([red, green, blue]: ReturnType<typeof rgba>) => {
        const linear = [red, green, blue].map((value) => {
          const normalized = value / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
      };
      const background = rgba(getComputedStyle(button).backgroundColor);
      const base = rgba(getComputedStyle(document.documentElement).getPropertyValue("--theme-sidebar-surface").trim());
      const mixedBackground = [0, 1, 2, 3].map((channel) => background[channel] * background[3] + base[channel] * (1 - background[3])) as [number, number, number, number];
      const foreground = rgba(getComputedStyle(button).color);
      const light = Math.max(luminance(foreground), luminance(mixedBackground));
      const dark = Math.min(luminance(foreground), luminance(mixedBackground));
      return {
        ratio: (light + 0.05) / (dark + 0.05),
        opacity: Number.parseFloat(getComputedStyle(button).opacity),
        borderStyle: getComputedStyle(button).borderTopStyle,
      };
    });
    expect(disabledReadability.ratio, `${themeId}: disabled purchase contrast`).toBeGreaterThanOrEqual(4.5);
    expect(disabledReadability.opacity, `${themeId}: disabled purchase opacity`).toBe(1);
    expect(disabledReadability.borderStyle, `${themeId}: disabled purchase affordance`).toBe("dashed");

    await firstCard.getByRole("button", { name: "Try preview" }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    const modalReadability = await page.evaluate(() => {
      const canvas = document.createElement("canvas");
      canvas.width = 1;
      canvas.height = 1;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas is unavailable for alpha checks");
      const alpha = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return context.getImageData(0, 0, 1, 1).data[3] / 255;
      };
      const rgba = (color: string) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        const [red, green, blue, opacity] = context.getImageData(0, 0, 1, 1).data;
        return [red, green, blue, opacity / 255] as const;
      };
      const luminance = ([red, green, blue]: ReturnType<typeof rgba>) => {
        const linear = [red, green, blue].map((value) => {
          const normalized = value / 255;
          return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
        });
        return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
      };
      const contrast = (foreground: string, background: string) => {
        const surface = rgba(background);
        const base = rgba(getComputedStyle(document.documentElement).getPropertyValue("--theme-sidebar-panel").trim());
        const bg = [0, 1, 2].map((channel) => surface[channel] * surface[3] + base[channel] * (1 - surface[3])) as [number, number, number];
        const fg = rgba(foreground);
        const lighter = Math.max(luminance(fg), luminance([...bg, 1] as const));
        const darker = Math.min(luminance(fg), luminance([...bg, 1] as const));
        return (lighter + 0.05) / (darker + 0.05);
      };
      const backdrop = document.querySelector<HTMLElement>(".store-preview-backdrop");
      const dialog = document.querySelector<HTMLElement>(".store-preview-dialog");
      const title = document.querySelector<HTMLElement>(".store-preview-dialog #store-preview-title");
      const description = document.querySelector<HTMLElement>(".store-preview-dialog .store-item-description");
      const hint = document.querySelector<HTMLElement>(".store-preview-dialog .store-preview-hint");
      const rarity = document.querySelector<HTMLElement>(".store-preview-dialog .store-rarity-label");
      const action = document.querySelector<HTMLElement>(".store-preview-dialog .store-action-button--purchase, .store-preview-dialog .store-action-button--activate");
      if (!backdrop || !dialog || !title || !description || !hint || !rarity || !action) throw new Error("Preview modal styles are missing");
      const computedBackdrop = getComputedStyle(backdrop);
      const dialogBackground = getComputedStyle(dialog).backgroundColor;
      return {
        backdropAlpha: alpha(computedBackdrop.backgroundColor),
        dialogAlpha: alpha(dialogBackground),
        backdropFilter: computedBackdrop.backdropFilter,
        titleContrast: contrast(getComputedStyle(title).color, dialogBackground),
        descriptionContrast: contrast(getComputedStyle(description).color, dialogBackground),
        hintContrast: contrast(getComputedStyle(hint).color, dialogBackground),
        rarityContrast: contrast(getComputedStyle(rarity).color, dialogBackground),
        actionContrast: contrast(getComputedStyle(action).color, getComputedStyle(action).backgroundColor),
      };
    });
    expect(modalReadability.backdropAlpha, `${themeId}: modal backdrop`).toBeGreaterThanOrEqual(0.9);
    expect(modalReadability.dialogAlpha, `${themeId}: modal surface`).toBeGreaterThanOrEqual(0.95);
    expect(modalReadability.backdropFilter).toBe("blur(2px)");
    for (const [label, ratio] of Object.entries(modalReadability).filter(([key]) => key.endsWith("Contrast"))) {
      expect(ratio, `${themeId}: modal ${label}`).toBeGreaterThanOrEqual(4.5);
    }
    await expect(page.getByRole("dialog").getByRole("heading")).toBeVisible();
    await expect(page.getByRole("dialog").locator(".store-item-description")).toBeVisible();
    await expect(page.getByRole("dialog").locator(".store-rarity-label")).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Close preview" }).click();

    const dimensions = await page.evaluate(() => ({ width: document.documentElement.clientWidth, scrollWidth: document.documentElement.scrollWidth }));
    expect(dimensions.scrollWidth, `${themeId}: horizontal overflow`).toBeLessThanOrEqual(dimensions.width);
  }
});
