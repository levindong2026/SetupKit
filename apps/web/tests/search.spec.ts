import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test("rustyfiles finds Tier C discovery without mixing into catalog count", async ({
  page,
}) => {
  await page.goto("/apps?q=rustyfiles");

  await expect(page.getByText("Showing 0 of 177 curated apps")).toBeVisible();
  const section = page.getByRole("region", {
    name: "Found in Discover (Tier C)",
  });
  await expect(section).toBeVisible();
  await expect(section.getByText("Tier C").first()).toBeVisible();
  await expect(
    section.getByRole("link", { name: /rustyfiles/i }).first(),
  ).toHaveAttribute("href", "/discover/rustyfiles");
  await expect(page.getByText("No matching apps found")).toHaveCount(0);
});

test("vscode finds Tier A catalog result first", async ({ page }) => {
  await page.goto("/apps?q=vscode");

  const firstCard = page.locator('main a[href^="/apps/"]').first();
  await expect(firstCard).toHaveAttribute("href", "/apps/vscode");
  await expect(firstCard.getByText("Verified install")).toBeVisible();
  await expect(page.getByText("Found in Discover (Tier C)")).toHaveCount(0);
});

test("nonsense finds none and shows Request and Submit actions", async ({
  page,
}) => {
  await page.goto("/apps?q=zzz-no-such-app-xyz");

  const main = page.locator("#main-content");
  await expect(main.getByText("No matching apps found")).toBeVisible();
  await expect(
    main.getByRole("link", { name: "Request an app" }),
  ).toHaveAttribute("href", "/request");
  await expect(
    main.getByRole("link", { name: "Submit an app" }),
  ).toHaveAttribute("href", "/submit");
  await expect(
    page.getByRole("region", { name: "Found in Discover (Tier C)" }),
  ).toHaveCount(0);
});

test("discover empty state shows matching catalog apps and no dead empty state", async ({
  page,
}) => {
  await page.goto("/discover?q=vscode");

  const section = page.getByRole("region", { name: "Found in Catalog" });
  await expect(section).toBeVisible();
  await expect(
    section.getByRole("link", { name: /Visual Studio Code/i }).first(),
  ).toHaveAttribute("href", "/apps/vscode");
  await expect(page.getByText("No matching apps found")).toHaveCount(0);

  await page.goto("/discover?q=zzz-no-such-app-xyz");
  const main = page.locator("#main-content");
  await expect(main.getByText("No matching apps found")).toBeVisible();
  await expect(
    main.getByRole("link", { name: "Request an app" }),
  ).toHaveAttribute("href", "/request");
  await expect(
    main.getByRole("link", { name: "Submit an app" }),
  ).toHaveAttribute("href", "/submit");
});

test("home hero search uses unified results", async ({ page }) => {
  await page.goto("/");
  const search = page.getByRole("searchbox", {
    name: "Search apps and GitHub releases",
  });
  await search.fill("rustyfiles");
  await search.press("Enter");

  await expect(page).toHaveURL(/\/apps\?q=rustyfiles$/);
  const section = page.getByRole("region", {
    name: "Found in Discover (Tier C)",
  });
  await expect(section).toBeVisible();
  await expect(
    section.getByRole("link", { name: /rustyfiles/i }).first(),
  ).toHaveAttribute("href", "/discover/rustyfiles");
});

test("Ctrl+K palette groups catalog and discovery results with tier badges and keyboard nav", async ({
  page,
}) => {
  await page.goto("/");
  await page.keyboard.press("Control+k");
  const input = page.locator("[cmdk-input]");
  await expect(input).toBeVisible();

  const dialog = page.getByRole("dialog");
  await input.fill("rustyfiles");
  await expect(dialog.getByText("Discover (Tier C)")).toBeVisible();
  const rustyItem = dialog.getByRole("option", { name: /rustyfiles/i });
  await expect(rustyItem).toBeVisible();
  await expect(rustyItem.getByText("Tier C")).toBeVisible();
  const selected = dialog.locator('[cmdk-item][aria-selected="true"]');
  await expect(selected).toContainText("rustyfiles");
  await input.press("Enter");
  await expect(page).toHaveURL(/\/discover\/rustyfiles$/);

  await page.goto("/");
  await page.keyboard.press("Control+k");
  const dialog2 = page.getByRole("dialog");
  const input2 = page.locator("[cmdk-input]");
  await input2.fill("localsend");
  await expect(dialog2.getByText("Catalog", { exact: true })).toBeVisible();
  await expect(dialog2.getByText("Discover (Tier C)")).toBeVisible();
  const selected2 = dialog2.locator('[cmdk-item][aria-selected="true"]');
  await expect(selected2).toContainText("Tier A");
  await input2.press("ArrowDown");
  await expect(selected2).toContainText("localsend/localsend");
  await input2.press("ArrowUp");
  await expect(selected2).toContainText("Tier A");
});

test("axe: /apps?q=rustyfiles has no critical or serious violations", async ({
  page,
}) => {
  await page.goto("/apps?q=rustyfiles");
  await expect(
    page.getByRole("region", { name: "Found in Discover (Tier C)" }),
  ).toBeVisible();
  const results = await new AxeBuilder({ page }).analyze();
  const blockers = results.violations.filter(
    (v) => v.impact === "critical" || v.impact === "serious",
  );
  expect(blockers).toEqual([]);
});
