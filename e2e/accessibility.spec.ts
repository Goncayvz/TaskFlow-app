import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const themes = [
  "theme-midnight", "theme-violet", "theme-abyssal", "theme-steampunk",
  "theme-atlantis", "theme-alchemist", "theme-eldergrove", "theme-crystal-cave",
  "theme-dragon-realm", "theme-enchanted-library", "theme-moon-palace",
  "theme-astral-observatory",
];
const routes = ["/", "/tasks", "/focus", "/analytics", "/store", "/profile", "/badges"];
const backgrounds = [
  "background-aurora", "background-forest", "background-blush-abstract",
  "background-lavender-haze", "background-soft-architecture", "background-sage-mood",
  "background-mauve-sunset", "background-pearl-essence",
];

for (const route of routes) {
  test(`WCAG 2.2 AA automated scan: ${route} across all themes`, async ({ page }) => {
    // This scan opens and runs axe on twelve themes; allow the complete scan to finish on slower CI hosts.
    test.setTimeout(60_000);
    for (const theme of themes) {
      await page.goto("/");
      await page.evaluate((themeId) => {
        localStorage.setItem("taskflow-progression", JSON.stringify({
          totalEarnedXp: 5000,
          availableXp: 5000,
          rewardedSessionIds: [],
          ownedStoreItemIds: [themeId, "background-sage-mood"],
          activeStoreItems: {
            themes: themeId,
            backgrounds: "background-sage-mood",
            icons: null,
            "profile-decorations": null,
          },
        }));
      }, theme);
      await page.goto(route);
      await page.waitForFunction(
        () => document.querySelectorAll("main h1, main h2, main button").length > 0,
        { timeout: 10_000 }
      );
      if (route === "/analytics") {
        await page.waitForFunction(
          () => {
            const charts = Array.from(document.querySelectorAll(".analytics-chart svg[role=application].recharts-surface"));
            return charts.length === 2 && charts.every((chart) => chart.clientWidth > 0 && chart.clientHeight > 0);
          },
          null,
          { timeout: 10_000 }
        );
        await expect(page.getByRole("group", { name: "Task Distribution" })).toBeVisible();
      }
      if (route === "/store") {
        await page.getByRole("button", { name: /^(Backgrounds|Arka Planlar)$/ }).click();
      }

      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(results.violations, `${route} / ${theme}`).toEqual([]);
    }
  });
}

test("WCAG 2.2 AA task contrast remains valid across every background", async ({ page }) => {
  for (const backgroundId of backgrounds) {
    await page.goto("/");
    await page.evaluate((activeBackground) => {
      localStorage.setItem("taskflow-progression", JSON.stringify({
        totalEarnedXp: 5000,
        availableXp: 5000,
        rewardedSessionIds: [],
        ownedStoreItemIds: ["theme-midnight", activeBackground],
        activeStoreItems: {
          themes: "theme-midnight",
          backgrounds: activeBackground,
          icons: null,
          "profile-decorations": null,
        },
      }));
    }, backgroundId);
    await page.goto("/tasks");

    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations, `/tasks / ${backgroundId}`).toEqual([]);
  }
});

test("task form dialog has no automated accessibility violations", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Add Task" }).click();
  const violations = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.violations).toEqual([]);
});

test("mobile navigation drawer has no automated accessibility violations", async ({ page, isMobile }) => {
  test.skip(!isMobile, "Mobile navigation drawer is tested on mobile Chromium.");
  await page.goto("/");
  await page.getByRole("button", { name: "Open menu" }).click();
  const violations = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze();
  expect(violations.violations).toEqual([]);
});
