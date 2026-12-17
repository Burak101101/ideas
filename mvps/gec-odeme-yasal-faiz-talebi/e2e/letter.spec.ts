import { test, expect } from "@playwright/test";
import { open, addInvoice, row } from "./helpers";

// Kabul 4: formal letter contains all figures; Copy writes to the clipboard.
test("formal claim letter has the breakdown and Copy puts it on the clipboard", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await row(page, "INV-060").getByRole("button", { name: "Write letter" }).click();
  await page.getByLabel("Your name (for letters)").fill("Sam Patel");
  await page.getByRole("radio", { name: /Formal claim/ }).check();
  const text = page.getByLabel("Letter text");
  for (const s of ["INV-060", "£1,500.00", "60 days", "£28.97", "£70.00", "£1,598.97", "Late Payment of Commercial Debts (Interest) Act 1998", "Sam Patel"]) {
    await expect(text).toHaveValue(new RegExp(s.replace(/[.()£$]/g, "\\$&")));
  }
  await page.getByRole("button", { name: "Copy" }).click();
  await expect(page.getByRole("status")).toHaveText("Copied to clipboard.");
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("Total now due: £1,598.97");
});

test("tone tiers change the letter; final notice has a reply deadline", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await row(page, "INV-060").getByRole("button", { name: "Write letter" }).click();
  await page.getByRole("radio", { name: /Friendly reminder/ }).check();
  const friendly = await page.getByLabel("Letter text").inputValue();
  expect(friendly).toContain("quick reminder");
  await page.getByRole("radio", { name: /Final notice/ }).check();
  await expect(page.getByLabel("Letter text")).toHaveValue(/FINAL NOTICE/);
  await expect(page.getByLabel("Letter text")).toHaveValue(/by 23 December 2026/);
  await page.getByLabel(/Reply deadline/).fill("14");
  await expect(page.getByLabel("Letter text")).toHaveValue(/by 30 December 2026/);
});

test("not-yet-due invoices offer no letter", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Future Co", number: "F-1", amount: "100", issueDate: "2026-12-10" });
  await expect(row(page, "F-1").getByRole("button", { name: "Write letter" })).toHaveCount(0);
});
