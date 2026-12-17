import { test, expect } from "@playwright/test";
import { open, addInvoice, row } from "./helpers";

// Review Ö1: letters are dated, the formal claim has a concrete pay-by date, sender details are saved.
test("letters are dated and carry the sender's business, contact and payment details", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await row(page, "INV-060").getByRole("button", { name: "Write letter" }).click();
  await page.getByLabel("Your name (for letters)").fill("Sam Patel");
  await page.getByLabel("Business name (optional)").fill("Patel Design Ltd");
  await page.getByLabel("Address and contact (one per line)").fill("12 Example Road, Leeds LS1 1AA\nsam@example.com");
  await page.getByLabel("Payment details (optional)").fill("Sort code 00-00-00, account 12345678");
  await page.getByRole("radio", { name: /Formal claim/ }).check();
  const text = page.getByLabel("Letter text");
  await expect(text).toHaveValue(/^Patel Design Ltd\n12 Example Road, Leeds LS1 1AA\nsam@example.com\n\n16 December 2026\n\nDear Northwind Studio,/);
  await expect(text).toHaveValue(/by 30 December 2026 \(14 days from the date of this letter\)/);
  await expect(text).toHaveValue(/Payment details: Sort code 00-00-00, account 12345678/);
  await expect(text).toHaveValue(/we are entitled/);
  await expect(text).toHaveValue(/Sam Patel\nPatel Design Ltd$/);

  // Details survive a reload.
  await page.reload();
  await row(page, "INV-060").getByRole("button", { name: "Write letter" }).click();
  await expect(page.getByLabel("Business name (optional)")).toHaveValue("Patel Design Ltd");
  await expect(page.getByLabel("Letter text")).toHaveValue(/Payment details: Sort code/);
});

test("letter date follows the 'Calculate as of' date; sole trader writes as 'I'", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await page.getByLabel("Calculate as of").fill("2026-12-20");
  await row(page, "INV-060").getByRole("button", { name: "Write letter" }).click();
  await page.getByRole("radio", { name: /Formal claim/ }).check();
  const text = page.getByLabel("Letter text");
  await expect(text).toHaveValue(/^20 December 2026\n/);
  await expect(text).toHaveValue(/by 3 January 2027/);
  await expect(text).toHaveValue(/I am entitled/);
});

// Review Y3: "Despite previous reminders" only when the user says reminders were sent.
test("final notice mentions previous reminders only when ticked", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  await row(page, "INV-060").getByRole("button", { name: "Write letter" }).click();
  await page.getByRole("radio", { name: /Final notice/ }).check();
  const text = page.getByLabel("Letter text");
  await expect(text).not.toHaveValue(/Despite previous reminders/);
  await page.getByLabel("I have already sent reminders about this invoice").check();
  await expect(text).toHaveValue(/Despite previous reminders/);
});
