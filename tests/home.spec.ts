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
