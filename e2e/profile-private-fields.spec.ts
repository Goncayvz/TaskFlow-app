import { expect, test } from "@playwright/test";

test("profile removes the account section while preserving profile data and controls", async ({ page }) => {
  await page.goto("/profile");

  await expect(page.getByRole("heading", { name: /Your Profile|Profilin/ })).toBeVisible();
  const profileContent = page.getByRole("main");
  await expect(profileContent.getByText(/Account|Hesap|Profile details|Profil bilgileri/i)).toHaveCount(0);
  await expect(page.getByText(/Email|E-posta|Phone|Telefon|Address|Adres|Location|Konum|Birth date|Doğum tarihi/i)).toHaveCount(0);
  await expect(page.getByText(/Website|Web sitesi/i)).toBeVisible();
  await expect(profileContent.getByText("https://example.com")).toBeVisible();
  await expect(page.getByRole("heading", { name: "Kullanıcı (User)" })).toBeVisible();

  const storedUserBeforeEdit = await page.evaluate(() => localStorage.getItem("user"));
  expect(storedUserBeforeEdit).not.toBeNull();
  const storedUser = JSON.parse(storedUserBeforeEdit ?? "{}") as Record<string, unknown>;
  expect(storedUser.email).toBe("user@example.com");
  expect(storedUser.phone).toBe("+90 XXX XXXX");
  expect(storedUser.location).toBe("Istanbul, TR");
  expect(storedUser.birthDate).toBe("2000-01-01");

  const hasProfileViewOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(hasProfileViewOverflow).toBe(false);

  await page.getByRole("button", { name: /Edit profile|Profili düzenle/ }).first().click();
  await expect(profileContent.getByText(/Account|Hesap/i)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Edit profile|Profili düzenle/ })).toBeVisible();
  await expect(page.getByLabel(/Email|E-posta|Phone|Telefon|Address|Adres|Location|Konum|Birth date|Doğum tarihi/i)).toHaveCount(0);
  await expect(page.getByLabel(/Name|Ad/)).toBeVisible();
  await expect(page.getByText(/Profile photo|Profil fotoğrafı/)).toBeVisible();
  await expect(page.getByLabel(/Job title|Meslek/)).toBeVisible();
  await expect(page.getByLabel(/About|Hakkında/)).toBeVisible();

  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth
  );
  expect(hasHorizontalOverflow).toBe(false);
});
