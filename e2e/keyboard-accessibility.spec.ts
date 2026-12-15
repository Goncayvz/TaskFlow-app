import { expect, test } from "@playwright/test";

test("task dialog traps keyboard focus and restores its opener", async ({ page }) => {
  await page.goto("/");
  const opener = page.getByRole("button", { name: "Add Task" });
  await opener.focus();
  await page.keyboard.press("Enter");

  const dialog = page.getByRole("dialog", { name: "Add New Task" });
  await expect(dialog).toBeVisible();
  const title = dialog.getByRole("textbox", { name: "Task Title", exact: true });
  await expect(title).toBeFocused();
  await expect(page.locator(".app-sidebar")).toHaveJSProperty("inert", true);

  await page.keyboard.press("Shift+Tab");
  const lastFocusable = await page.evaluate(() => document.activeElement?.textContent?.trim());
  expect(lastFocusable).toContain("Cancel");
  await page.keyboard.press("Tab");
  await expect(title).toBeFocused();

  await page.keyboard.press("Tab");
  await expect(dialog.getByLabel("Description")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
});

test("task dialog keeps focus inside while background is inert", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add Task" }).click();
  const dialog = page.getByRole("dialog");
  const backgroundLink = page.locator(".app-sidebar-nav-link").first();
  await expect.poll(() => backgroundLink.evaluate((element) => Boolean(element.closest("[inert]")))).toBe(true);
  await backgroundLink.evaluate((element: HTMLElement) => element.focus());
  await expect(dialog.getByRole("textbox", { name: "Task Title", exact: true })).toBeFocused();
});

test("mobile menu opens, traps focus, closes with Escape, and restores opener", async ({ page, isMobile }) => {
  test.skip(!isMobile, "This interaction is specific to the mobile navigation drawer.");
  await page.goto("/");
  const opener = page.locator(".app-mobile-menu-button");
  await opener.focus();
  await page.keyboard.press("Enter");

  const menu = page.getByRole("dialog", { name: "Navigation menu" });
  await expect(menu).toBeVisible();
  await expect(opener).toHaveAttribute("aria-expanded", "true");
  await expect(opener).toHaveAttribute("aria-controls", "app-sidebar-navigation");
  await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();

  await page.keyboard.press("Shift+Tab");
  await expect(menu.locator("select")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(menu.getByRole("button", { name: "Close menu" })).toBeFocused();

  await page.keyboard.press("Escape");
  await expect(menu).toHaveCount(0);
  await expect(opener).toHaveAttribute("aria-expanded", "false");
  await expect(opener).toBeFocused();
  await expect(page.locator("#app-sidebar-navigation")).toHaveJSProperty("inert", true);
});

test("mobile navigation links work by keyboard and return focus when closing", async ({ page, isMobile }) => {
  test.skip(!isMobile, "This interaction is specific to the mobile navigation drawer.");
  await page.goto("/");
  const opener = page.locator(".app-mobile-menu-button");
  await opener.focus();
  await page.keyboard.press("Enter");
  const menu = page.getByRole("dialog", { name: "Navigation menu" });
  const tasksLink = menu.getByRole("link", { name: "Tasks" });
  await tasksLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/tasks$/);
  await expect(opener).toBeFocused();
});

test("profile editing moves focus to the form and restores its opener", async ({ page }) => {
  await page.goto("/profile");
  const opener = page.getByRole("button", { name: "Edit profile" });
  await opener.focus();
  await page.keyboard.press("Enter");

  const name = page.getByRole("textbox", { name: "Name" });
  await expect(name).toBeFocused();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(opener).toBeFocused();
});
