import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const path of ["/", "/manual", "/upload", "/tips", "/about", "/plans", "/sign-in", "/sign-up"]) {
  test("accessibility on " + path, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator('footer a[href="/"] img')).toBeVisible();
    await expect(page.locator("main h1")).toHaveCount(1);
    await expect(page).toHaveTitle(/.+ · InvoiceMix/);
    if (path === "/manual" || path === "/upload") {
      await page.locator("summary").click();
      await page.locator("#workspace-actions button").first().click();
      await expect(page.locator("#workspace-actions a").first()).toBeVisible();
    }
    const scan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"]).analyze();
    expect(scan.violations.map(v => ({ rule: v.id, nodes: v.nodes.map(n => n.target) }))).toEqual([]);
  });
}

test("keyboard users can skip navigation and open filters", async ({ page }) => {
  await page.goto("/manual");
  await expect(page.locator("#target")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.locator('a[href="#main"]')).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.locator("#target")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page.locator("#min")).toBeVisible();
});
