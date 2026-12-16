import { test, expect } from "@playwright/test";
import { open, addInvoice, col, row } from "./helpers";

// Kabul 1: £1,500, 60 days overdue → 60 days, £70, interest = hand-calculated, survives reload.
test("£1,500 invoice 60 days late shows days, £70 and statutory interest; persists after reload", async ({ page }) => {
  await open(page); // today 2026-12-16
  // issued 2026-09-17 + 30 days → due 2026-10-17 → 60 days late on 2026-12-16
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1,500", issueDate: "2026-09-17" });
  await expect(col(page, "INV-060", "days")).toHaveText("60");
  await expect(col(page, "INV-060", "compensation")).toHaveText("£70.00");
  // Interest starts 2026-10-18 (Jul–Dec) → base rate on 30 Jun 2026 = 3.75% → 11.75%.
  // Hand calc: 1500 × 0.1175 × 60 / 365 = 28.9726… → £28.97
  await expect(col(page, "INV-060", "rate")).toHaveText("11.75%");
  await expect(col(page, "INV-060", "interest")).toHaveText("£28.97");
  await expect(col(page, "INV-060", "claim")).toHaveText("£98.97");

  await page.reload();
  await expect(row(page, "INV-060")).toBeVisible();
  await expect(col(page, "INV-060", "interest")).toHaveText("£28.97");
});

// Kabul 2: £500 → £40, £12,000 → £100; not-yet-due → £0.00
test("compensation bands and not-yet-due invoice", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "A Ltd", number: "S-500", amount: "500", issueDate: "2026-10-01" });
  await addInvoice(page, { client: "B Ltd", number: "L-12000", amount: "12000", issueDate: "2026-10-01" });
  await addInvoice(page, { client: "C Ltd", number: "FUT-1", amount: "2500", issueDate: "2026-12-10" });
  await expect(col(page, "S-500", "compensation")).toHaveText("£40.00");
  await expect(col(page, "L-12000", "compensation")).toHaveText("£100.00");
  await expect(col(page, "FUT-1", "interest")).toHaveText("£0.00");
  await expect(col(page, "FUT-1", "compensation")).toHaveText("£0.00");
  await expect(row(page, "FUT-1")).toContainText("Not yet due");
});

test("validation errors are shown and nothing is added", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Add invoice" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "Enter" })).toContainText("client's name");
  await expect(page.getByRole("alert").filter({ hasText: "Enter" })).toContainText("amount greater than £0");
  await expect(page.getByTestId("invoice-row")).toHaveCount(0);
});

test("default terms are 30 days and the due date is previewed", async ({ page }) => {
  await open(page);
  await expect(page.getByLabel("Payment terms (days)")).toHaveValue("30");
  await page.getByLabel("Invoice date").fill("2026-12-20");
  await expect(page.getByTestId("due-preview")).toHaveText("Due 2027-01-19");
});
