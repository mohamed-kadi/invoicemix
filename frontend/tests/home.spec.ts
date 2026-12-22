import { expect, test } from "@playwright/test";

test("the homepage demonstrates matches without submitting invoice data", async ({ page }) => {
  const requests: string[] = [];
  page.on("request", r => { if (r.url().includes("/api/")) requests.push(r.url()); });
  await page.goto("/");
  const example = page.getByRole("region", { name: "Example match" });
  await expect(example.getByText("$4,750.00", { exact: true })).toHaveCount(2);
  await example.getByRole("button").click();
  await expect(example.getByText("$1,800.00", { exact: true })).toHaveCount(2);
  expect(requests).toEqual([]);
  await page.getByRole("link", { name: "Enter invoices" }).click();
  await expect(page.locator("#target")).toBeFocused();
  await page.goBack();
  await page.getByRole("link", { name: "Upload a spreadsheet" }).click();
  await expect(page.locator("#invoice-file")).toBeAttached();
});

test("translated examples fit small screens", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  for (const language of ["Français", "العربية"]) {
    await page.locator("nav button").click();
    await page.getByText(language, { exact: true }).click();
    await page.locator("main header button").click();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});
