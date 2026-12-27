import { expect, test } from "@playwright/test";

test.describe("Phase 5 & 7 Phnom Penh Digital Demo Workspace", () => {
  test("navigates from home to /demo in Khmer and switches to EN seamlessly", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/");
    await page.getByRole("link", { name: /សាកល្បង Demo ឥឡូវនេះ/ }).click();
    await expect(page).toHaveURL(/\/demo$/, { timeout: 15000 });

    await expect(page.getByRole("heading", { name: "ផែនការផលិតផល" })).toBeVisible();
    await expect(page.getByRole("banner").getByText("សាកល្បង Demo", { exact: true })).toBeVisible();
    await expect(page.locator('[data-column-name="រង់ចាំធ្វើ"]')).toBeVisible();
    await expect(page.locator('[data-column-name="កំពុងអនុវត្ត"]')).toBeVisible();
    await expect(page.locator('[data-column-name="កំពុងត្រួតពិនិត្យ"]')).toBeVisible();
    await expect(page.locator('[data-column-name="បានបញ្ចប់"]')).toBeVisible();
    await expect(
      page.locator('[data-column-name="រង់ចាំធ្វើ"]').getByText("ភ្ជាប់ប្រព័ន្ធទូទាត់ ABA PayWay & KHQR")
    ).toBeVisible();

    await page.getByRole("banner").locator('[data-locale-option="en"]').click();
    await expect(page.getByRole("heading", { name: "Product Roadmap" })).toBeVisible();
    await expect(
      page.locator('[data-column-name="Backlog"]').getByText("Integrate ABA PayWay & KHQR checkout")
    ).toBeVisible();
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
    await expect(page.getByRole("button", { name: "+ ការងារថ្មី" })).toBeVisible();
    await page.getByRole("heading", { name: "ផែនការផលិតផល" }).click();

    await page.keyboard.press("c");
    const modal = page.getByRole("dialog", { name: "បង្កើតការងាររហ័ស" });
    await expect(modal).toBeVisible();
    await modal.getByLabel("ចំណងជើង").fill("បង្កើតប្រព័ន្ធតាមដានការងារ");
    await modal.getByLabel("កម្រិតអាទិភាព").selectOption("high");
    await modal.getByRole("button", { name: "បង្កើតការងារ", exact: true }).click();

    await expect(page.getByText("បង្កើតប្រព័ន្ធតាមដានការងារ")).toBeVisible();

    await page.getByText("បង្កើតប្រព័ន្ធតាមដានការងារ").click();
    const drawer = page.getByRole("dialog", { name: "ព័ត៌មានលម្អិតការងារ" });
    await expect(drawer).toBeVisible();

    await drawer.getByLabel("ចំណងជើង").fill("បង្កើតប្រព័ន្ធតាមដានការងារ v2");
    await drawer.getByRole("button", { name: "រក្សាទុកការកែប្រែ" }).click();
    await expect(drawer.getByText("បានរក្សាទុក")).toBeVisible();

    await drawer.getByLabel("មតិយោបល់ថ្មី").fill("រួចរាល់សម្រាប់ការត្រួតពិនិត្យសុវត្ថិភាព។");
    await drawer.getByRole("button", { name: "បញ្ជូនមតិ" }).click();
    await expect(drawer.getByText("រួចរាល់សម្រាប់ការត្រួតពិនិត្យសុវត្ថិភាព។")).toBeVisible();

    await drawer.getByRole("button", { name: "កែសម្រួល" }).click();
    await drawer.getByLabel("កែសម្រួលមតិយោបល់").fill("បានអនុម័តរួចរាល់។");
    await drawer.getByRole("button", { name: "រក្សាទុក", exact: true }).click();
    await expect(drawer.getByText("បានអនុម័តរួចរាល់។")).toBeVisible();

    await drawer.getByRole("button", { name: "លុប", exact: true }).click();
    await expect(drawer.getByText("បានអនុម័តរួចរាល់។")).toHaveCount(0);

    await page.keyboard.press("Escape");
    await expect(drawer).toHaveCount(0);
    await expect(page.getByText("បង្កើតប្រព័ន្ធតាមដានការងារ v2")).toBeVisible();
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

    const backlogColumn = page.locator('[data-column-name="រង់ចាំធ្វើ"]');
    const inProgressColumn = page.locator('[data-column-name="កំពុងអនុវត្ត"]');
    const card = backlogColumn.getByText("បន្ថែមការនាំចេញរបាយការណ៍ CSV ប្រចាំសប្ដាហ៍");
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

    await expect(inProgressColumn.getByText("បន្ថែមការនាំចេញរបាយការណ៍ CSV ប្រចាំសប្ដាហ៍")).toBeVisible();

    await page.reload();
    await expect(
      page.locator('[data-column-name="កំពុងអនុវត្ត"]').getByText("បន្ថែមការនាំចេញរបាយការណ៍ CSV ប្រចាំសប្ដាហ៍")
    ).toBeVisible();

    await page.getByRole("button", { name: "កំណត់ Demo ឡើងវិញ" }).click();
    await expect(
      page.locator('[data-column-name="រង់ចាំធ្វើ"]').getByText("បន្ថែមការនាំចេញរបាយការណ៍ CSV ប្រចាំសប្ដាហ៍")
    ).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("syncs search and priority filters to URL and clears cleanly", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/demo");
    await page.getByRole("heading", { name: "ផែនការផលិតផល" }).click();
    await page.keyboard.press("/");
    const searchInput = page.getByLabel("ស្វែងរកការងារ");
    await expect(searchInput).toBeFocused();
    await searchInput.fill("KHQR");

    await expect(page).toHaveURL(/q=KHQR/);
    await expect(page.getByText("ភ្ជាប់ប្រព័ន្ធទូទាត់ ABA PayWay & KHQR")).toBeVisible();
    await expect(page.getByText("បន្ថែមការនាំចេញរបាយការណ៍ CSV ប្រចាំសប្ដាហ៍")).toHaveCount(0);

    await page.getByLabel("តម្រងតាមអាទិភាព").selectOption("urgent");
    await expect(page).toHaveURL(/priority=urgent/);

    await page.reload();
    await expect(page.getByLabel("ស្វែងរកការងារ")).toHaveValue("KHQR");
    await expect(page.getByLabel("តម្រងតាមអាទិភាព")).toHaveValue("urgent");
    await expect(page.getByText("ភ្ជាប់ប្រព័ន្ធទូទាត់ ABA PayWay & KHQR")).toBeVisible();

    await page.getByRole("button", { name: "សម្អាតតម្រង" }).click();
    await expect(page).toHaveURL(/\/demo$/, { timeout: 15000 });
    await expect(page.getByText("បន្ថែមការនាំចេញរបាយការណ៍ CSV ប្រចាំសប្ដាហ៍")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("switches RBAC roles and demo boards cleanly", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/demo");
    await expect(page.getByRole("heading", { name: "ផែនការផលិតផល" })).toBeVisible();

    const banner = page.getByRole("banner");
    await banner.getByLabel("តួនាទី Demo").selectOption("member");
    await expect(page.getByRole("button", { name: "+ បន្ថែមជួរឈរ" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "+ ការងារថ្មី" })).toBeVisible();

    await banner.getByLabel("តួនាទី Demo").selectOption("viewer");
    await expect(page.getByRole("button", { name: "+ ការងារថ្មី" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "+ បន្ថែមការងារ" })).toHaveCount(0);

    await page.getByText("ភ្ជាប់ប្រព័ន្ធទូទាត់ ABA PayWay & KHQR").click();
    const drawer = page.getByRole("dialog", { name: "ព័ត៌មានលម្អិតការងារ" });
    await expect(drawer.getByText("បានត្រឹមអាន")).toBeVisible();
    await expect(drawer.getByLabel("ចំណងជើង")).toBeDisabled();
    await page.keyboard.press("Escape");

    await banner.getByLabel("ប្ដូរក្ដារ Demo").selectOption("30000000-0000-4000-8000-000000000002");
    await expect(page.getByRole("heading", { name: "ប្រតិបត្តិការ និងប្រព័ន្ធ" })).toBeVisible();
    await expect(page.locator('[data-column-name="ត្រូវពិនិត្យ"]')).toBeVisible();
    await expect(page.locator('[data-column-name="កំពុងដោះស្រាយ"]')).toBeVisible();
    await expect(page.locator('[data-column-name="ដោះស្រាយរួច"]')).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
