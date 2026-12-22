import { expect, test } from "@playwright/test";

for (const path of ["/manual", "/upload"]) {
  test("each match has a distinct invoice list and actual total on " + path, async ({ page }) => {
    const id = "INV-" + "7".repeat(36);
    await page.route("**/api/combinations/preview", route => route.fulfill({
      json: { rows: [["A", "50"], ["B", "75"], [id, "125.01"]], columns: 2, header: false },
    }));
    await page.route(/\/api\/combinations(\/upload)?$/, route => route.fulfill({
      json: { combinations: [["A", "B"], [id]], combinationCount: 2,
        invoiceAmounts: { A: "50", B: "75", [id]: "125.01" } },
    }));
    await page.goto(path);
    await page.locator("#target").fill("125");
    await page.locator("summary").click();
    await page.locator("#tolerance").fill("0.01");
    if (path === "/manual") {
      for (const [i, [key, amount]] of [["A", "50"], ["B", "75"], [id, "125.01"]].entries()) {
        if (i) await page.getByText("+ Add invoice").click();
        await page.locator("form tbody input[type=text]").last().fill(key);
        await page.locator("form tbody input[type=number]").last().fill(amount);
      }
    } else {
      await page.locator("#invoice-file").setInputFiles({
        name: "test.csv", mimeType: "text/csv", buffer: Buffer.from(`A,50\nB,75\n${id},125.01`),
      });
    }
    await page.locator("button[type=submit]").click();
    const results = page.locator("#workspace-results");
    await expect(results.getByRole("heading", { level: 3 })).toHaveCount(2);
    const first = results.getByRole("table", { name: "Combination 1" });
    await expect(first.locator("tbody tr")).toHaveCount(2);
    await expect(first.locator("tfoot td")).toHaveText("125.00");
    await expect(results.getByRole("table", { name: "Combination 2" }).locator("tfoot td")).toHaveText("125.01");
    await page.setViewportSize({ width: 320, height: 800 });
    await page.locator("nav button").click();
    await page.getByText("العربية", { exact: true }).click();
    await expect(results.locator("tbody").last()).toContainText(id);
    expect(await results.evaluate(el => [...el.querySelectorAll("th, td")].every(cell => cell.scrollWidth <= cell.clientWidth))).toBe(true);
  });
}
