import { expect, test } from "@playwright/test";

test.describe("Phase 2 workspace, board, and member route guards", () => {
  test("unauthenticated access to /workspaces/[slug] redirects to /login with next param", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/workspaces/acme");
    await expect(page).toHaveURL(/\/login\?next=%2Fworkspaces%2Facme/);
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("unauthenticated access to /workspaces/[slug]/members redirects to /login with next param", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/workspaces/acme/members");
    await expect(page).toHaveURL(/\/login\?next=%2Fworkspaces%2Facme%2Fmembers/);
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("unauthenticated access to /workspaces/[slug]/boards/[boardId] redirects to /login with next param", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    const boardId = "00000000-0000-0000-0000-000000000000";
    await page.goto(`/workspaces/acme/boards/${boardId}`);
    await expect(page).toHaveURL(
      new RegExp(`/login\\?next=%2Fworkspaces%2Facme%2Fboards%2F${boardId}`)
    );
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
