import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import works from "../src/content/works.json";

const paintingCount = works.filter((work) => work.category === "painting").length;
const drawingCount = works.filter((work) => work.category === "drawing").length;
const firstWork = works[0];
const firstTitle = firstWork.title ?? firstWork.alt;

test("the archive shows every work", async ({ page }) => {
  await page.goto("/works");
  await expect(page.getByRole("list").first().getByRole("link")).toHaveCount(works.length);
});

test("filters show only the chosen kind of work", async ({ page }) => {
  await page.goto("/works");
  await page.getByRole("button", { name: "Drawings" }).click();
  await expect(page.getByRole("button", { name: "Drawings" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("list").first().getByRole("link")).toHaveCount(drawingCount);
  await expect(page).toHaveURL(/filter=drawings/);
  await page.getByRole("button", { name: "Paintings" }).click();
  await expect(page.getByRole("list").first().getByRole("link")).toHaveCount(paintingCount);
});

test("a work opens over the archive and Escape goes back", async ({ page }) => {
  await page.goto("/works");
  await page.getByRole("link", { name: firstWork.alt }).click();
  const dialog = page.getByRole("dialog", { name: firstTitle });
  await expect(dialog).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`/works/${firstWork.slug}`));
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL(/\/works$/);
});

test("the right arrow key moves to the next work", async ({ page }) => {
  await page.goto("/works");
  await page.getByRole("link", { name: firstWork.alt }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(new RegExp(`/works/${works[1].slug}`));
});

test("a direct link opens the full work page", async ({ page }) => {
  await page.goto(`/works/${firstWork.slug}`);
  await expect(page.getByRole("heading", { level: 2, name: firstTitle })).toBeVisible();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("the archive and a work page have no accessibility violations", async ({ page }) => {
  for (const path of ["/works", `/works/${firstWork.slug}`]) {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(results.violations, path).toEqual([]);
  }
});

test("the drifting scroll can be paused", async ({ page }) => {
  await page.goto("/works");
  const pause = page.getByRole("button", { name: /Pause scrolling/ });
  await pause.click();
  await expect(page.getByRole("button", { name: /Play scrolling/ })).toHaveAttribute("aria-pressed", "true");
});

test("reduced motion turns the drifting scroll off", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/works");
  await expect(page.getByRole("button", { name: /Pause scrolling/ })).toHaveCount(0);
});
