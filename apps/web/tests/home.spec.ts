import { expect, test } from "@playwright/test";

test("home placeholder renders heading", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "SetupKit" })).toBeVisible();
});
