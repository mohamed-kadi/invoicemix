import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";

test.skip(!process.env.LIVE_API, "Requires a local Spring API and a build targeting it");

test("exact decimal search, duplicate feedback, tolerance and CSV export", async ({ page }) => {
  await page.goto("/manual");
  await page.locator("#target").fill("0.30");
  await page.getByRole("button", { name: "+ Add invoice" }).click();
  const ids = page.locator("tbody input[type=text]");
  const amounts = page.locator("tbody input[type=number]");
  await ids.first().fill("A");
  await ids.last().fill("A");
  await expect(page.locator("tbody input[aria-invalid=true]")).toHaveCount(2);
  await ids.last().fill("B");
  await amounts.first().fill("0.10");
  await amounts.last().fill("0.20");
  const submit = page.locator("button[type=submit]");
  await submit.click();
  const status = page.locator("#workspace-results [role=status]");
  await expect(status).toContainText("Found 1");
  await expect(page.locator("#workspace-results")).toContainText("0.30");
  await page.locator("#target").fill("0.31");
  await submit.click();
  await expect(status).toContainText("No combinations");
  await page.locator("summary").click();
  await page.locator("#tolerance").fill("0.01");
  await submit.click();
  await expect(status).toContainText("Found 1");
  const download = page.waitForEvent("download");
  await page.locator("#workspace-results").getByText("Export CSV").click();
  expect(await readFile(await (await download).path(), "utf8")).toContain("0.30");
});

test("mapped upload preserves digits and rejects duplicate rows", async ({ page }) => {
  await page.goto("/upload");
  const amount = "9007199254740993.05";
  await page.locator("#target").fill(amount);
  const file = page.locator("#invoice-file");
  await file.setInputFiles({ name: "test.csv", mimeType: "text/csv",
    buffer: Buffer.from("Tax,Due,Ref\n5," + amount + ",INV-1") });
  await page.locator("form input[type=checkbox]").check();
  await page.locator("form select").first().selectOption("3");
  await expect(page.locator("tbody")).toContainText("INV-1");
  await page.locator("button[type=submit]").click();
  await expect(page.locator("#workspace-results")).toContainText("Found 1");
  await expect(page.locator("#workspace-results")).toContainText("9,007,199,254,740,993.05");
  await file.setInputFiles({ name: "dup.csv", mimeType: "text/csv",
    buffer: Buffer.from("ID,Amount\nA,10\nA,20") });
  await page.locator("button[type=submit]").click();
  await expect(page.getByText(/Duplicate invoice ID A in rows 2 and 3/)).toBeVisible();
});
