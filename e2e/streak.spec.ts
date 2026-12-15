import { expect, test } from "@playwright/test";

test("a paused real focus minute is stored and counted after reload", async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("focus-completed-pomodoros") === null) localStorage.setItem("focus-completed-pomodoros", "[]");
    if (localStorage.getItem("taskflow-progression") === null) localStorage.setItem("taskflow-progression", JSON.stringify({
      totalEarnedXp: 0, availableXp: 0, rewardedSessionIds: [], ownedStoreItemIds: [],
      activeStoreItems: { themes: null, backgrounds: null, icons: null, "profile-decorations": null },
    }));
  });
  await page.clock.install({ time: new Date() });
  await page.goto("/focus");
  await page.getByRole("button", { name: "Start" }).click();
  await page.clock.fastForward(61_000);
  await page.getByRole("button", { name: "Pause" }).click();
  const sessions = await page.evaluate(() => JSON.parse(localStorage.getItem("focus-completed-pomodoros") ?? "[]"));
  expect(sessions).toHaveLength(1);
  expect(sessions[0].minutes).toBeGreaterThanOrEqual(1);
  await page.goto("/");
  await expect(page.getByText("1 days", { exact: true })).toHaveCount(2);
  await page.reload();
  await expect(page.getByText("1 days", { exact: true })).toHaveCount(2);
});

test("starting and stopping immediately does not create streak time", async ({ page }) => {
  await page.addInitScript(() => {
    if (localStorage.getItem("focus-completed-pomodoros") === null) localStorage.setItem("focus-completed-pomodoros", "[]");
  });
  await page.clock.install({ time: new Date() });
  await page.goto("/focus");
  await page.getByRole("button", { name: "Start" }).click();
  await page.getByRole("button", { name: "Pause" }).click();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem("focus-completed-pomodoros") ?? "[]"))).toHaveLength(0);
});
