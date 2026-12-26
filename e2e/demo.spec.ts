import { expect, test } from "@playwright/test";

test.describe("Phase 5 Try Demo Workspace mode", () => {
  test("navigates from home to /demo and renders seeded board without page errors", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/");
    await page.getByRole("link", { name: "Try Demo Workspace" }).click();
    await expect(page).toHaveURL(/\/demo$/);

    await expect(page.getByText("Demo Mode")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Product Roadmap" })).toBeVisible();
    await expect(page.locator('[data-column-name="Backlog"]')).toBeVisible();
    await expect(page.locator('[data-column-name="In Progress"]')).toBeVisible();
    await expect(page.locator('[data-column-name="In Review"]')).toBeVisible();
    await expect(page.locator('[data-column-name="Done"]')).toBeVisible();
    await expect(page.getByText("Audit RLS policies for workspace isolation")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("supports keyboard shortcut C, task detail drawer edit, and comments CRUD", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/demo");
    await expect(page.getByRole("button", { name: "+ New task" })).toBeVisible();
    await page.getByRole("heading", { name: "Product Roadmap" }).click();

    await page.keyboard.press("c");
    const modal = page.getByRole("dialog", { name: "Quick create task" });
    await expect(modal).toBeVisible();
    await modal.getByLabel("Title").fill("Implement audit log");
    await modal.getByLabel("Priority").selectOption("high");
    await modal.getByRole("button", { name: "Create task" }).click();

    await expect(page.getByText("Implement audit log")).toBeVisible();

    await page.getByText("Implement audit log").click();
    const drawer = page.getByRole("dialog", { name: "Task details" });
    await expect(drawer).toBeVisible();

    await drawer.getByLabel("Title").fill("Implement audit log v2");
    await drawer.getByRole("button", { name: "Save changes" }).click();
    await expect(drawer.getByText("Saved")).toBeVisible();

    await drawer.getByLabel("New comment").fill("Ready for security review.");
    await drawer.getByRole("button", { name: "Post comment" }).click();
    await expect(drawer.getByText("Ready for security review.")).toBeVisible();

    await drawer.getByRole("button", { name: "Edit" }).click();
    await drawer.getByLabel("Edit comment").fill("Approved for merge.");
    await drawer.getByRole("button", { name: "Save", exact: true }).click();
    await expect(drawer.getByText("Approved for merge.")).toBeVisible();

    await drawer.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(drawer.getByText("Approved for merge.")).toHaveCount(0);

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(page.getByText("Implement audit log v2")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("persists drag-and-drop card move in localStorage and resets cleanly", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/demo");
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();

    const backlogColumn = page.locator('[data-column-name="Backlog"]');
    const inProgressColumn = page.locator('[data-column-name="In Progress"]');
    const card = backlogColumn.getByText("Add CSV export for sprint retrospective");
    await expect(card).toBeVisible();

    const cardBox = await card.boundingBox();
    const targetBox = await inProgressColumn.boundingBox();
    if (!cardBox || !targetBox) {
      throw new Error("Expected bounding boxes for drag source and target");
    }

    await page.mouse.move(cardBox.x + cardBox.width / 2, cardBox.y + cardBox.height / 2);
    await page.mouse.down();
    await page.mouse.move(cardBox.x + cardBox.width / 2 + 24, cardBox.y + cardBox.height / 2, {
      steps: 6,
    });
    await page.mouse.move(targetBox.x + targetBox.width / 2, targetBox.y + 120, {
      steps: 12,
    });
    await page.mouse.up();

    await expect(
      inProgressColumn.getByText("Add CSV export for sprint retrospective")
    ).toBeVisible();

    await page.reload();
    await expect(
      page
        .locator('[data-column-name="In Progress"]')
        .getByText("Add CSV export for sprint retrospective")
    ).toBeVisible();

    await page.getByRole("button", { name: "Reset demo" }).click();
    await expect(
      page
        .locator('[data-column-name="Backlog"]')
        .getByText("Add CSV export for sprint retrospective")
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("syncs search and priority filters to URL and clears cleanly", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/demo");
    await page.getByRole("heading", { name: "Product Roadmap" }).click();
    await page.keyboard.press("/");
    const searchInput = page.getByLabel("Search tasks");
    await expect(searchInput).toBeFocused();
    await searchInput.fill("RLS");

    await expect(page).toHaveURL(/q=RLS/);
    await expect(page.getByText("Audit RLS policies for workspace isolation")).toBeVisible();
    await expect(page.getByText("Add CSV export for sprint retrospective")).toHaveCount(0);

    await page.getByLabel("Filter by priority").selectOption("urgent");
    await expect(page).toHaveURL(/priority=urgent/);

    await page.reload();
    await expect(page.getByLabel("Search tasks")).toHaveValue("RLS");
    await expect(page.getByLabel("Filter by priority")).toHaveValue("urgent");
    await expect(page.getByText("Audit RLS policies for workspace isolation")).toBeVisible();

    await page.getByRole("button", { name: "Clear filters" }).click();
    await expect(page).toHaveURL(/\/demo$/);
    await expect(page.getByText("Add CSV export for sprint retrospective")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("switches RBAC roles and demo boards cleanly", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/demo");
    await expect(page.getByRole("heading", { name: "Product Roadmap" })).toBeVisible();

    const banner = page.getByRole("banner");
    await banner.getByLabel("Demo role").selectOption("member");
    await expect(page.getByRole("button", { name: "+ Add column" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "+ New task" })).toBeVisible();

    await banner.getByLabel("Demo role").selectOption("viewer");
    await expect(page.getByRole("button", { name: "+ New task" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "+ Add task" })).toHaveCount(0);

    await page.getByText("Audit RLS policies for workspace isolation").click();
    const drawer = page.getByRole("dialog", { name: "Task details" });
    await expect(drawer.getByText("Read-only")).toBeVisible();
    await expect(drawer.getByLabel("Title")).toBeDisabled();
    await page.keyboard.press("Escape");

    await banner
      .getByLabel("Switch demo board")
      .selectOption("30000000-0000-4000-8000-000000000002");
    await expect(page.getByRole("heading", { name: "Platform Reliability" })).toBeVisible();
    await expect(page.locator('[data-column-name="To Triage"]')).toBeVisible();
    await expect(page.locator('[data-column-name="Active"]')).toBeVisible();
    await expect(page.locator('[data-column-name="Resolved"]')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
