import { test, expect } from "@playwright/test";
import { ensureMachine, ensureMaterial, createQuote } from "./helpers";

test("quote totals: 75 + 100×0.25×75 = $1,950 machine cost plus material, 20% margin", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await ensureMaterial(page, "Al 6061", "4", "kg");
  await page.goto("/quotes/new");
  await page.getByLabel("Customer", { exact: true }).fill("Acme Pumps");
  await page.getByLabel("Quantity (parts)").fill("100");
  await page.getByLabel(/Margin/).fill("20");
  const machineSel = page.getByLabel("Machine 1", { exact: true });
  const opts = await machineSel.locator("option").allTextContents();
  await machineSel.selectOption({ index: opts.findIndex((t) => t.startsWith("CNC-1 (")) });
  await page.getByLabel("Setup hours 1").fill("1");
  await page.getByLabel("Hours per part 1").fill("0,25");
  const matSel = page.getByLabel("Material 1", { exact: true });
  const mopts = await matSel.locator("option").allTextContents();
  await matSel.selectOption({ index: mopts.findIndex((t) => t.startsWith("Al 6061 (")) });
  await page.getByLabel("Amount per part 1").fill("0.5");

  await expect(page.getByTestId("machine-cost")).toHaveText("$1,950.00");
  await expect(page.getByTestId("material-cost")).toHaveText("$200.00");
  await expect(page.getByTestId("total-cost")).toHaveText("$2,150.00");
  await expect(page.getByTestId("price")).toHaveText("$2,580.00");
  await expect(page.getByTestId("per-part")).toHaveText("$25.80");

  await page.getByRole("button", { name: "Save quote" }).click();
  await page.waitForURL(/\/quotes\/\d+$/);
  await expect(page.getByTestId("total-cost")).toHaveText("$2,150.00");
  await expect(page.getByTestId("price")).toHaveText("$2,580.00");
  await expect(page.getByTestId("per-part")).toHaveText("$25.80");
  await expect(page.getByText("26 h")).toBeVisible();
});

test("invalid quote shows errors and does not save", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await page.goto("/quotes/new");
  await page.getByLabel("Quantity (parts)").fill("2.5");
  await page.getByRole("button", { name: "Save quote" }).click();
  // customer is HTML-required; fill it to reach server validation
  await page.getByLabel("Customer", { exact: true }).fill("X");
  await page.getByRole("button", { name: "Save quote" }).click();
  await expect(page.getByText("Quantity must be a whole number")).toBeVisible();
  await expect(page).toHaveURL(/\/quotes\/new$/);
});

test("a draft quote can be edited", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  const url = await createQuote(page, { customer: "Edit Co", quantity: "10", margin: "0", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.1" }] });
  await expect(page.getByTestId("price")).toHaveText("$150.00");
  await page.getByRole("link", { name: "Edit" }).click();
  await page.getByLabel("Quantity (parts)").fill("20");
  await page.getByRole("button", { name: "Save quote" }).click();
  await page.waitForURL(url);
  await expect(page.getByTestId("price")).toHaveText("$225.00");
});
