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

// CI has no GPU, and WebGL there can start and then fail, so the 3D wall is not reliable to click.
// The test turns WebGL off and uses the grid, which opens the same detail view as the wall.
test("a painting on the home page opens its details", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      if (type.startsWith("webgl")) return null;
      return (getContext as (...args: unknown[]) => RenderingContext | null).call(this, type, ...rest);
    } as typeof getContext;
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Larger Than Death", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Larger Than Death" });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(/\/$/);
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
});
