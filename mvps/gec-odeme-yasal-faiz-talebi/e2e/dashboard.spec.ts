import { test, expect } from "@playwright/test";
import { open, addInvoice, row, col, clientRow, setAsOf } from "./helpers";

// Kabul 5: two invoices for the same client add up; paid one stops accruing.
test("client totals add up and paid invoice stops accruing on the next day", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  // 500, due 2026-11-16 → 30 days late, 11.75%: 500 × .1175 × 30/365 = 4.828… → £4.83
  await addInvoice(page, { client: "Northwind Studio", number: "INV-030", amount: "500", issueDate: "2026-10-17" });
  const r = clientRow(page, "Northwind Studio");
  await expect(r).toContainText("£2,000.00");
  await expect(r).toContainText("£33.80"); // 28.97 + 4.83
  await expect(r).toContainText("£110.00"); // 70 + 40
  await expect(r).toContainText("60 days");

  await row(page, "INV-030").getByRole("button", { name: "Mark paid" }).click();
  await row(page, "INV-030").getByLabel("Payment date").fill("2026-12-16");
  await row(page, "INV-030").getByRole("button", { name: "Save" }).click();
  await expect(row(page, "INV-030")).toContainText("Paid late");
  await expect(r).toContainText("£1,500.00");
  const before = await col(page, "INV-030", "interest").textContent();
  expect(before).toBe("£4.83");

  await setAsOf(page, "2026-12-17");
  await expect(col(page, "INV-060", "days")).toHaveText("61");
  await expect(col(page, "INV-030", "interest")).toHaveText(before!);
  await expect(col(page, "INV-030", "days")).toHaveText("30");
});

test("client names are grouped regardless of case and spacing", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Acme Ltd", number: "A1", amount: "100", issueDate: "2026-10-01" });
  await addInvoice(page, { client: "acme  ltd", number: "A2", amount: "100", issueDate: "2026-10-01" });
  await expect(page.getByTestId("client-row")).toHaveCount(1);
});
