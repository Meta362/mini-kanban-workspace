import { expect, test } from "@playwright/test";

test.describe("Phase 3 kanban board route guards", () => {
  test("unauthenticated board access preserves full redirect path with zero page errors", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    const boardId = "11111111-1111-4111-8111-111111111111";
    await page.goto(`/workspaces/demo-team/boards/${boardId}`);
    await expect(page).toHaveURL(
      new RegExp(`/login\\?next=%2Fworkspaces%2Fdemo-team%2Fboards%2F${boardId}`)
    );
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("unauthenticated board access with arbitrary board slug redirects cleanly", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/workspaces/demo-team/boards/non-existent-board");
    await expect(page).toHaveURL(
      /\/login\?next=%2Fworkspaces%2Fdemo-team%2Fboards%2Fnon-existent-board/
    );
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("unauthenticated board access with URL filter query params redirects cleanly without page errors", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    const boardId = "11111111-1111-4111-8111-111111111111";
    const statusId = "22222222-2222-4222-8222-222222222222";
    const targetPath = `/workspaces/demo-team/boards/${boardId}?status=${statusId}&priority=urgent&assignee=unassigned&q=auth`;

    await page.goto(targetPath);
    await expect(page).toHaveURL(
      new RegExp(`/login\\?next=%2Fworkspaces%2Fdemo-team%2Fboards%2F${boardId}`)
    );
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
