import { expect, test, type Page } from "@playwright/test";

for (const width of [320, 768, 1024, 1440]) {
  test(`navigation stays in place at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    const logo = page.locator("nav img");
    await expect(logo).toBeVisible();
    const positions = () => page.locator("nav a").evaluateAll(links =>
      links.map(link => [link.getBoundingClientRect().x, link.getBoundingClientRect().y]));
    const original = await positions();
    const node = await logo.elementHandle();
    for (const path of ["/manual", "/upload", "/tips", "/about", "/"]) {
      await page.locator(`nav a[href="${path}"], footer a[href="${path}"]`).last().click();
      await expect(page).toHaveURL(path);
      expect(await node?.evaluate(img => img.isConnected)).toBe(true);
      expect(await positions()).toEqual(original);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  });
}

async function manual(page: Page) {
  await page.goto("/manual");
  await page.locator("#target").fill("25");
  await page.locator("form input[type=text]:visible").fill("A");
  await page.locator("form input[type=number]:visible").last().fill("25");
  await page.locator("button[type=submit]").click();
}

test("guest migration keeps scenarios and removes demo credentials", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("invoice-mix-auth-users", "demo");
    localStorage.setItem("invoice-mix-auth-session", "demo");
    localStorage.setItem("invoice-mix-scenarios", "[]");
  });
  await page.goto("/");
  await expect(page.locator("nav")).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage))).toEqual(["invoice-mix-scenarios"]);
});

test("cancel a pending search and retry without losing inputs", async ({ page }) => {
  let hold = true;
  await page.route("**/api/combinations", async route => {
    if (hold) return;
    await route.fulfill({ json: { combinations: [["A"]], combinationCount: 1, invoiceAmounts: { A: 25 } } });
  });
  await manual(page);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("status")).toContainText("cancelled");
  hold = false;
  await page.locator("button[type=submit]").click();
  await expect(page.getByRole("status")).toContainText("Found 1");
});

test("upload shows zero matches and sends filters", async ({ page }) => {
  await page.route("**/api/combinations/preview", route => route.fulfill({
    json: { rows: [["ID", "Amount"], ["A", "25"]], columns: 2, header: true },
  }));
  let body = "";
  await page.route("**/api/combinations/upload", async route => {
    body = route.request().postData() ?? "";
    await route.fulfill({ json: { combinations: [], combinationCount: 0, invoiceAmounts: { A: 25 } } });
  });
  await page.goto("/upload");
  await page.locator("#target").fill("50");
  await page.locator("summary").click();
  await page.locator("#required").fill("A");
  await page.locator("#invoice-file").setInputFiles({
    name: "invoices.csv", mimeType: "text/csv", buffer: Buffer.from("ID,Amount\nA,25"),
  });
  await page.locator("button[type=submit]").click();
  await expect(page.getByRole("status")).toContainText("No combinations");
  expect(body).toContain('name="requiredIds"');
  await page.locator("#workspace-actions h2 button").click();
  await page.locator("#workspace-actions").getByText("Save scenario").click();
  const modal = page.getByRole("dialog");
  await modal.getByRole("textbox").fill("Upload review");
  await page.evaluate(() => {
    Storage.prototype.setItem = () => { throw new Error("storage full"); };
  });
  await modal.getByRole("button", { name: "Save scenario" }).click();
  await expect(modal.getByRole("alert")).toContainText("Couldn’t save");
  await expect(modal.getByRole("textbox")).toHaveValue("Upload review");
  await modal.getByText("Cancel").click();
  await expect(page.locator("#workspace-scenarios h2")).toContainText("0");
});

test("saved scenario opens from Home and restores the manual form", async ({ page }) => {
  await page.route("**/api/combinations", route => route.fulfill({
    json: { combinations: [["A"]], combinationCount: 1, invoiceAmounts: { A: 25 } },
  }));
  await manual(page);
  const save = page.getByRole("button", { name: "Save scenario" });
  await save.click();
  const modal = page.getByRole("dialog");
  const input = modal.getByRole("textbox");
  await expect(input).toBeFocused();
  await expect(input).toHaveValue("Scenario 1");
  await input.fill("   ");
  await expect(modal.getByRole("button", { name: "Save scenario" })).toBeDisabled();
  await input.press("Escape");
  await expect(save).toBeFocused();
  await save.click();
  await input.fill("January payment");
  await input.press("Enter");
  await expect(page.getByText("Saved “January payment” in this browser.")).toBeVisible();
  await page.goto("/");
  await page.getByRole("link", { name: "Saved scenarios" }).click();
  await expect(page.getByText("January payment")).toBeVisible();
  await page.getByRole("button", { name: "Load" }).click();
  await expect(page.locator("#target")).toHaveValue("25");
  await expect(page.getByRole("status")).toContainText("Found 1");
});

test("mobile navigation fits French and Arabic", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 });
  await page.goto("/");
  for (const [language, dir] of [["Français", "ltr"], ["العربية", "rtl"]]) {
    await page.locator("nav button").click();
    await page.getByText(language, { exact: true }).click();
    await expect(page.locator("html")).toHaveAttribute("dir", dir);
    for (const path of ["/manual", "/upload"]) {
      await page.locator(`nav a[href="${path}"]`).click();
      await expect(page).toHaveURL(path);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
});
