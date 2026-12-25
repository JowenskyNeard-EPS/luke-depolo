import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Prototype at /prototype/detail. A link with ?work= opens the painting, with or without WebGL.
test("a link to a painting opens its detail view", async ({ page }) => {
  await page.goto("/prototype/detail?work=larger-than-death");
  const dialog = page.getByRole("dialog", { name: "Larger Than Death" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("img", { name: /Larger Than Death/ })).toBeVisible();
});

test("the detail view has no accessibility violations", async ({ page }) => {
  await page.goto("/prototype/detail?work=larger-than-death");
  await expect(page.getByRole("dialog")).toBeVisible();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
  expect(results.violations).toEqual([]);
});

test("Escape closes the detail view and removes the link", async ({ page }) => {
  await page.goto("/prototype/detail?work=larger-than-death");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).not.toHaveURL(/work=/);
});

test("the close button closes the detail view", async ({ page }) => {
  await page.goto("/prototype/detail?work=larger-than-death");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});
