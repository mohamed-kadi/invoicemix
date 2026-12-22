import { test, expect } from "@playwright/test";

test("account previews never accept credentials and guest access stays available", async ({ page }) => {
  const posts: string[] = [];
  page.on("request", r => { if (r.method() === "POST") posts.push(r.url()); });
  await page.goto("/");
  await page.getByRole("link", { name: "Compare plans" }).click();
  await page.locator('article').last().getByRole("link").click();
  await expect(page).toHaveURL(/sign-up\?plan=pro/);
  await expect(page.locator("main input:disabled")).toHaveCount(3);
  await page.locator('main a[href="/sign-in"]').click();
  await expect(page.locator("main input:disabled")).toHaveCount(2);
  await page.getByText("Continue as guest").click();
  await expect(page.locator("#target")).toBeFocused();
  expect(posts).toEqual([]);
});

test("mobile visitors can compare plans and access both account previews", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  for (const language of ["Français", "العربية"]) {
    for (const path of ["/plans", "/sign-in", "/sign-up", "/"]) {
      await page.goto(path, { waitUntil: "domcontentloaded" });
      await page.locator("nav button").click();
      await page.getByText(language, { exact: true }).click();
      await expect(page.locator("main h1")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
