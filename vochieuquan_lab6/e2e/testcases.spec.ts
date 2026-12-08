import { test, expect } from "@playwright/test";

test("create and delete a test case end-to-end", async ({ page }) => {
  const title = `E2E TestCase ${Date.now()}`;
  await page.goto("/");

  await page.getByRole("button", { name: /New Test Case/i }).click();
  await page.getByLabel(/Title/i).fill(title);
  await page.getByRole("button", { name: /Create/i }).click();

  await expect(page.getByText(title)).toBeVisible();

  await page
    .getByRole("row")
    .filter({ hasText: title })
    .getByRole("button", { name: /Delete/i })
    .click();

  await page.getByRole("button", { name: /Confirm/i }).click();
  await expect(page.getByText(title)).toHaveCount(0);
});
