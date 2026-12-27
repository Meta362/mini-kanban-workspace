import { expect, test } from "@playwright/test";

test.describe("Phase 1 authentication routes and guards", () => {
  test("unauthenticated access to /workspaces redirects to /login", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/workspaces");
    await expect(page).toHaveURL(/\/login\?next=%2Fworkspaces/);
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("login form validates invalid email and short password in Khmer", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/login");
    await page.getByLabel("អ៊ីមែល").fill("not-an-email");
    await page.getByLabel("ពាក្យសម្ងាត់").fill("123");
    await page.getByRole("button", { name: "ចូលប្រើប្រាស់" }).click();

    await expect(page.getByText("សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។")).toBeVisible();
    await expect(page.getByText("ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួអក្សរ។")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("register form validates mismatched passwords in Khmer", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/register");
    await page.getByLabel("អ៊ីមែល").fill("test@example.com");
    await page.getByLabel("ពាក្យសម្ងាត់", { exact: true }).fill("password123");
    await page.getByLabel("បញ្ជាក់ពាក្យសម្ងាត់").fill("password999");
    await page.getByRole("button", { name: "បង្កើតគណនី" }).click();

    await expect(page.getByText("ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ។")).toBeVisible();
    expect(pageErrors).toEqual([]);
  });

  test("home page navigates cleanly to /login and /register", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (error) => {
      pageErrors.push(error);
    });

    await page.goto("/");
    await page.getByRole("link", { name: "ចូលប្រើប្រាស់" }).click();
    await expect(page).toHaveURL(/\/login/, { timeout: 15000 });
    await expect(page.getByRole("heading", { name: "ចូលប្រើប្រាស់" })).toBeVisible();

    await page.getByRole("link", { name: "បង្កើតថ្មី" }).click();
    await expect(page).toHaveURL(/\/register/, { timeout: 15000 });
    await expect(page.getByRole("heading", { name: "បង្កើតគណនី" })).toBeVisible();
    expect(pageErrors).toEqual([]);
  });
});
