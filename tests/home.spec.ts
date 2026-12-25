import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const THEMES = ["dark", "light"] as const;

test("home page shows the artist's name", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Luke DePolo" })).toBeVisible();
});

for (const theme of THEMES) {
  test(`home page has no accessibility violations in the ${theme} theme`, async ({ page }) => {
    await page.goto("/");
    if (theme === "light") {
      await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
    }
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations).toEqual([]);
  });
}

// With WebGL the wall shows; without it, a grid. Either way, a painting opens the detail view.
test("a painting on the home page opens its details", async ({ page }) => {
  // Reduced motion keeps the wall still, so the test checks the detail view, not the drift.
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const gridButton = page.getByRole("button", { name: "Larger Than Death", exact: true });
  const nextButton = page.getByRole("button", { name: "Next" });
  await expect(gridButton.or(nextButton)).toBeVisible();
  if (await gridButton.isVisible()) {
    await gridButton.click();
  } else {
    await nextButton.click();
    await page.getByRole("button", { name: /Larger Than Death, show details/ }).click();
  }
  const dialog = page.getByRole("dialog", { name: "Larger Than Death" });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
