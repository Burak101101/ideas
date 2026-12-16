import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { open, addInvoice } from "./helpers";

// Kabul 6: CSV has one row per invoice with interest/compensation columns.
test("Download CSV exports one row per invoice with interest and compensation", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await addInvoice(page, { client: "B Ltd", number: "L-12000", amount: "12000", issueDate: "2026-10-01" });
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  expect(dl.suggestedFilename()).toBe("late-payments-2026-12-16.csv");
  const csv = await readFile((await dl.path())!, "utf8");
  const lines = csv.trim().split("\n");
  expect(lines).toHaveLength(3);
  expect(lines[0]).toContain("interest_gbp");
  expect(lines[0]).toContain("compensation_gbp");
  const inv = lines.find((l) => l.includes("INV-060"))!;
  expect(inv).toContain("28.97");
  expect(inv).toContain("70.00");
  expect(lines.find((l) => l.includes("L-12000"))).toContain("100.00");
});
