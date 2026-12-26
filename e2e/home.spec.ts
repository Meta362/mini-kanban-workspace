import { expect, test } from "@playwright/test";

test("home page renders Kanban Workspace without runtime errors", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error);
  });

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(/Kanban Workspace/);
  await expect(page.getByRole("heading", { name: "Kanban Workspace" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Try Demo Workspace" })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("unknown route renders 404 recovery page with Try Demo Workspace CTA", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error);
  });

  const response = await page.goto("/non-existent-page-404");
  expect(response?.status()).toBe(404);

  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await page.getByRole("link", { name: "Try Demo Workspace" }).click();
  await expect(page).toHaveURL(/\/demo$/);
  expect(pageErrors).toEqual([]);
});
