import { expect, test } from "@playwright/test";

test("home page renders Kanban Workspace in Khmer by default and switches to EN + Dark mode", async ({
  page,
}) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error);
  });

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page).toHaveTitle(/Kanban Workspace/);
  await expect(page.locator("html")).toHaveAttribute("lang", "km");
  await expect(page.getByRole("link", { name: /សាកល្បង Demo ឥឡូវនេះ/ })).toBeVisible();

  await page.locator('[data-locale-option="en"]').click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.getByRole("link", { name: /Try Demo Workspace/ })).toBeVisible();

  await page.getByRole("button", { name: "Toggle light/dark theme" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("html")).toHaveClass(/dark/);
  expect(pageErrors).toEqual([]);
});

test("unknown route renders 404 recovery page with Demo CTA", async ({ page }) => {
  const pageErrors: Error[] = [];
  page.on("pageerror", (error) => {
    pageErrors.push(error);
  });

  const response = await page.goto("/non-existent-page-404");
  expect(response?.status()).toBe(404);

  await expect(page.getByRole("heading", { name: "រកមិនឃើញទំព័រនេះទេ" })).toBeVisible();
  await page.getByRole("link", { name: "សាកល្បង Demo" }).click();
  await expect(page).toHaveURL(/\/demo$/);
  expect(pageErrors).toEqual([]);
});
