import { test, expect } from "@playwright/test";
import { open, addInvoice, row, col } from "./helpers";

// Review Y6: invoices can be edited in place; figures recalculate.
test("editing an invoice updates amount and terms and recalculates", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await row(page, "INV-060").getByRole("button", { name: "Edit" }).click();
  await expect(page.getByRole("heading", { name: "Edit invoice" })).toBeVisible();
  await expect(page.getByLabel("Amount (£)")).toHaveValue("1500.00");
  await expect(page.getByLabel("Payment terms (days)")).toHaveValue("30");
  await page.getByLabel("Amount (£)").fill("500");
  await page.getByLabel("Payment terms (days)").fill("60");
  await page.getByRole("button", { name: "Save changes" }).click();
  await expect(page.getByRole("heading", { name: "Add an invoice" })).toBeVisible();
  await expect(page.getByTestId("invoice-row")).toHaveCount(1);
  // Due 2026-11-16 → 30 days late on 2026-12-16; £500 → £40.
  await expect(col(page, "INV-060", "days")).toHaveText("30");
  await expect(col(page, "INV-060", "compensation")).toHaveText("£40.00");
  await page.reload();
  await expect(col(page, "INV-060", "days")).toHaveText("30");
});

// Review Y1: payment date must not be before the invoice date or after the as-of date.
test("payment date before the invoice date or after as-of is rejected", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await row(page, "INV-060").getByRole("button", { name: "Mark paid" }).click();
  await row(page, "INV-060").getByLabel("Payment date").fill("2020-01-01");
  await row(page, "INV-060").getByRole("button", { name: "Save" }).click();
  await expect(row(page, "INV-060").getByRole("alert")).toContainText("before the invoice date");
  await expect(row(page, "INV-060")).toContainText("Overdue");
  await row(page, "INV-060").getByLabel("Payment date").fill("2026-12-20");
  await row(page, "INV-060").getByRole("button", { name: "Save" }).click();
  await expect(row(page, "INV-060").getByRole("alert")).toContainText("after");
  await row(page, "INV-060").getByLabel("Payment date").fill("2026-12-01");
  await row(page, "INV-060").getByRole("button", { name: "Save" }).click();
  await expect(row(page, "INV-060")).toContainText("Paid late");
});

// Review Y2: very long names are capped and wrap inside the tables.
test("long client names are capped and do not push the table columns away", async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await open(page);
  await page.getByLabel("Client", { exact: true }).fill("X".repeat(300));
  await expect(page.getByLabel("Client", { exact: true })).toHaveValue("X".repeat(120));
  await page.getByLabel("Invoice number").fill("L-1");
  await page.getByLabel("Amount (£)").fill("100");
  await page.getByLabel("Invoice date").fill("2026-09-17");
  await page.getByRole("button", { name: "Add invoice" }).click();
  await expect(col(page, "L-1", "claim")).toBeInViewport();
  const box = await page.getByRole("table", { name: "Invoices" }).boundingBox();
  expect(box!.width).toBeLessThanOrEqual(1280);
});
