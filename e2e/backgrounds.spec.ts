import { expect, test, type Page } from "@playwright/test";

const ids = ["background-blush-abstract", "background-lavender-haze", "background-soft-architecture", "background-sage-mood", "background-mauve-sunset", "background-pearl-essence"];
const key = "taskflow-progression";

async function store(page: Page, background: string | null = null, theme: string | null = null) {
  await page.addInitScript(({ key, background, theme }) => {
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({
      totalEarnedXp: 5000, availableXp: 5000, rewardedSessionIds: [],
      ownedStoreItemIds: [background, theme].filter(Boolean),
      activeStoreItems: { themes: theme, backgrounds: background, icons: null, "profile-decorations": null },
    }));
  }, { key, background, theme });
  await page.goto("/store");
  await page.getByRole("button", { name: /^(Backgrounds|Arka Planlar)$/ }).click();
}

async function activate(page: Page, id: string) {
  const image = page.locator(`img[src="/images/backgrounds/${id}.svg"]`);
  const card = page.locator("article").filter({ has: image });
  const activateButton = card.getByRole("button", { name: "Activate", exact: true });
  if (await activateButton.count()) {
    await activateButton.click();
  } else {
    await card.getByRole("button", { name: "Buy", exact: true }).click();
    await page.getByRole("button", { name: "Activate now", exact: true }).click();
  }
  await expect(page.locator("html")).toHaveAttribute("data-background", id);
}

test("six SVG previews load, apply identically, and persist", async ({ page }) => {
  await store(page);
  for (const id of ids) {
    const image = page.locator(`img[src="/images/backgrounds/${id}.svg"]`);
    await expect(image).toBeVisible();
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true);
    await activate(page, id);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).toContain(`/images/backgrounds/${id}.svg`);
    await expect.poll(() => page.evaluate(storageKey => localStorage.getItem(storageKey), key)).toContain(id);
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-background", id);
    await page.getByRole("button", { name: /^(Backgrounds|Arka Planlar)$/ }).click();
  }
});

test("theme and background are independent and persist", async ({ page }) => {
  await store(page, "background-sage-mood", "theme-midnight");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "theme-midnight");
  await page.getByRole("button", { name: /^(Themes|Temalar)$/ }).click();
  await expect(page.locator("html")).toHaveAttribute("data-background", "background-sage-mood");
  await page.getByRole("button", { name: /^(Backgrounds|Arka Planlar)$/ }).click();
  await activate(page, ids[0]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "theme-midnight");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "theme-midnight");
  await expect(page.locator("html")).toHaveAttribute("data-background", ids[0]);
});

for (const id of ["background-aurora", "background-forest"]) {
  test(`${id} remains functional and persisted`, async ({ page }) => {
    await store(page, id);
    await expect(page.locator("html")).toHaveAttribute("data-background", id);
    expect(await page.evaluate(() => getComputedStyle(document.body).backgroundImage)).not.toBe("none");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-background", id);
  });
}

test("store has no horizontal overflow at desktop and mobile viewport", async ({ page }) => {
  await store(page);
  await expect(page.getByRole("heading", { name: /^(Store|Mağaza)$/ })).toBeVisible();
  const size = await page.evaluate(() => ({ client: document.documentElement.clientWidth, scroll: document.documentElement.scrollWidth }));
  expect(size.scroll).toBeLessThanOrEqual(size.client);
});
