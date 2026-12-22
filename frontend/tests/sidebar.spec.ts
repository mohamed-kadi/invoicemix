import { expect, test } from "@playwright/test";

for (const path of ["/manual", "/upload"]) {
  test("workspace tools on " + path, async ({ page }) => {
    const scenarios = Array.from({ length: 8 }, (_, i) => ({
      id: String(i), name: "Scenario " + i, target: "250", tolerance: "1",
      invoices: [{ id: "A", amount: "250" }], requiredInvoiceIds: ["A"],
    }));
    await page.addInitScript(rows => localStorage.setItem("invoice-mix-scenarios", JSON.stringify(rows)), scenarios);
    let requests = 0;
    await page.route("**/api/combinations", route => {
      requests++;
      return route.fulfill({ json: { combinations: [["A"]], combinationCount: 1, invoiceAmounts: { A: 250 } } });
    });
    await page.goto(path);
    const tools = page.getByRole("complementary", { name: "Workspace tools" });
    await expect(tools.getByRole("button", { name: "Summary" })).toHaveAttribute("aria-expanded", "true");
    await tools.getByText("Actions", { exact: true }).click();
    await expect(tools.getByText("Export CSV")).toBeDisabled();
    await tools.getByText("Shortcuts").click();
    await tools.getByText("Results & exports").click();
    await expect(page.locator("#results-title")).toBeFocused();
    await page.locator("#workspace-shortcuts").getByText("Saved scenarios").click();
    const rows = tools.getByRole("listitem");
    await expect(rows).toHaveCount(8);
    await rows.first().getByRole("button", { name: /Delete/ }).click();
    await rows.first().getByText("Cancel").click();
    await expect(rows).toHaveCount(8);
    await rows.first().getByRole("button", { name: /Delete/ }).click();
    await rows.first().getByText("Delete").click();
    await expect(rows).toHaveCount(7);
    await rows.last().getByText("Load").click();
    await expect(page.locator("#workspace-results [role=status]")).toContainText("Found 1");
    await expect(page.locator("#workspace-summary")).toContainText("250.00");
    await expect(page.locator("#workspace-summary")).toContainText("± 1.00");
    expect(requests).toBe(1);
  });
}

test("expanded mobile tools wrap long saved names and translated labels", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.addInitScript(() => localStorage.setItem("invoice-mix-scenarios", JSON.stringify([
    { id: "1", name: "Invoice".repeat(12), target: "250", invoices: [], requiredInvoiceIds: [] },
  ])));
  await page.goto("/manual");
  for (const id of ["actions", "scenarios", "shortcuts"]) {
    await page.locator("#workspace-" + id + " h2 button").click();
  }
  for (const language of ["Français", "العربية"]) {
    await page.locator("nav button").click();
    await page.getByText(language, { exact: true }).click();
    await expect(page.locator("aside [aria-expanded=true]")).toHaveCount(4);
    expect(await page.locator("aside[aria-label]").evaluate(el =>
      el.scrollWidth <= el.clientWidth && document.documentElement.scrollWidth <= innerWidth
    )).toBe(true);
  }
});
