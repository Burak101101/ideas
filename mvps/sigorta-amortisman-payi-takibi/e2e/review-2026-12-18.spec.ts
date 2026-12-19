import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { addItem, addPayment, addReceipt, claimRow, col, createClaim, open } from "./helpers";

test("Ö1: insurer, policy and claim numbers appear on the letter and in the CSV", async ({ page }) => {
  await createClaim(page, { name: "Oak St hail", lossDate: "2026-07-01" });
  await expect(page.getByTestId("claim-ids-missing")).toBeVisible();
  await page.getByRole("button", { name: "Edit claim" }).click();
  await page.getByLabel("Insurer").fill("Prairie Mutual");
  await page.getByLabel("Policy number").fill("HO-445566");
  await page.getByLabel("Claim number").fill("CLM-2026-0091");
  await page.getByLabel("Insured", { exact: true }).fill("Jordan Lee");
  await page.getByLabel("Property address").fill("12 Oak St, Ames, IA 50010");
  await page.getByLabel("Contact").fill("jordan@example.com");
  await page.getByRole("button", { name: "Save claim" }).click();
  await expect(page.getByTestId("claim-ids")).toContainText("Claim number: CLM-2026-0091");
  await page.reload();
  await expect(page.getByTestId("claim-ids")).toContainText("Policy number: HO-445566");
  await addItem(page, "Roof", "20000", "5000");

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download claim summary (CSV)" }).click()]);
  const csv = readFileSync((await dl.path())!, "utf8");
  for (const l of ["Insurer,Prairie Mutual", "Policy number,HO-445566", "Claim number,CLM-2026-0091", "Insured,Jordan Lee",
    'Property address,"12 Oak St, Ames, IA 50010"', "Contact,jordan@example.com"]) expect(csv).toContain(l);

  await page.getByRole("link", { name: "Printable summary" }).click();
  const ids = page.getByTestId("claim-ids");
  await expect(ids.locator("[data-field=insurer]")).toHaveText("Prairie Mutual");
  await expect(ids.locator("[data-field=claimNumber]")).toHaveText("CLM-2026-0091");
  await expect(ids.locator("[data-field=propertyAddress]")).toHaveText("12 Oak St, Ames, IA 50010");
  await expect(ids.locator("[data-field=insuredName]")).toHaveText("Jordan Lee");
});

test("Ö2: download a backup, lose browser data, restore everything including attachments", async ({ page }) => {
  await createClaim(page, { name: "Backup me", lossDate: "2026-07-01" });
  await addItem(page, "Roof", "1000", "100");
  const form = page.getByRole("form", { name: "Receipt form" });
  await form.getByLabel("Attachment (optional, ≤ 1 MB)").setInputFiles({ name: "invoice.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 x") });
  await addReceipt(page, "2026-09-01", "950", "Roof repair", ["Roof"]);
  await open(page);
  await expect(page.getByTestId("backup-reminder")).toContainText("not downloaded a backup");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download backup (JSON)" }).click()]);
  expect(dl.suggestedFilename()).toBe("holdback-ledger-backup-2026-12-18.json");
  const file = (await dl.path())!;
  await expect(page.getByTestId("backup-reminder")).toHaveCount(0);
  await expect(page.getByTestId("last-backup")).toContainText("Dec 18, 2026");

  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByTestId("claim-row")).toHaveCount(0);
  await page.getByLabel("Restore from backup").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("{}") });
  await expect(page.getByTestId("backup-msg")).toHaveText("This file is not a Holdback Ledger backup.");
  await page.getByLabel("Restore from backup").setInputFiles(file);
  await expect(page.getByTestId("backup-msg")).toContainText("Restored 1 claim (1 added, 0 replaced)");
  await page.reload();
  await claimRow(page, "Backup me").getByRole("link").click();
  await expect(page.getByRole("link", { name: "invoice.pdf" })).toBeVisible();
  await expect(page.getByTestId("receipt-row")).toContainText("Roof repair");
});

test("Ö3: receipts below unpaid ACV are not claimable depreciation", async ({ page }) => {
  await createClaim(page, { name: "No ACV yet", lossDate: "2026-07-01", start: "loss" });
  await addItem(page, "Roof", "20000", "5000");
  await addReceipt(page, "2026-09-01", "3000", "Deposit", ["Roof"]);
  await expect(col(page, "Roof", "claimable")).toHaveText("$0.00");
  await expect(page.getByTestId("total-claimable")).toHaveText("$0.00");
  await expect(col(page, "Roof", "docs")).toContainText("ACV owed $15,000.00");
  await expect(page.getByTestId("acv-owed")).toContainText("$15,000.00 of actual cash value");
  await addPayment(page, "2026-08-15", "15000", ["Roof"]);
  await expect(page.getByTestId("acv-owed")).toHaveCount(0);
  await addReceipt(page, "2026-10-01", "15000", "Roofer final", ["Roof"]);
  await expect(col(page, "Roof", "claimable")).toHaveText("$3,000.00");
});

test("Y3/Y4: helpful text with no items; no warning once all depreciation is recovered", async ({ page }) => {
  await createClaim(page, { name: "Old empty", lossDate: "2026-01-02", start: "loss" });
  await expect(page.getByTestId("claim-alert")).toContainText("No line items yet");
  await createClaim(page, { name: "Settled", lossDate: "2026-06-01", start: "loss" }); // deadline 2026-11-28, passed
  await addItem(page, "Roof", "20000", "5000");
  await addPayment(page, "2026-07-01", "15000", ["Roof"]);
  await addReceipt(page, "2026-08-01", "20000", "Roofer", ["Roof"]);
  await expect(page.getByTestId("deadline-badge")).toHaveText("Deadline passed");
  const form = page.getByRole("form", { name: "Payment form" });
  await form.getByLabel("Kind").selectOption("depreciation");
  await addPayment(page, "2026-09-01", "5000", ["Roof"]);
  await expect(page.getByTestId("deadline-badge")).toHaveCount(0);
  await expect(page.getByTestId("settled-badge")).toBeVisible();
  await open(page);
  await expect(claimRow(page, "Settled").getByTestId("claim-alert")).toHaveCount(0);
});

test("Y1: mobile shows a hint that the item table scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await createClaim(page, { name: "Phone", lossDate: "2026-07-01" });
  await addItem(page, "Roof", "20000", "5000");
  await expect(page.getByTestId("scroll-hint")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});

test("Y2: image receipts are reproduced on the printable letter", async ({ page }) => {
  await createClaim(page, { name: "Pics", lossDate: "2026-07-01" });
  await addItem(page, "Roof", "1000", "100");
  const png = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64");
  const form = page.getByRole("form", { name: "Receipt form" });
  await form.getByLabel("Attachment (optional, ≤ 1 MB)").setInputFiles({ name: "photo.png", mimeType: "image/png", buffer: png });
  await expect(form.getByText("photo.png")).toBeVisible();
  await addReceipt(page, "2026-09-01", "950", "Shingles", ["Roof"]);
  await form.getByLabel("Attachment (optional, ≤ 1 MB)").setInputFiles({ name: "inv.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4") });
  await expect(form.getByText("inv.pdf")).toBeVisible();
  await addReceipt(page, "2026-09-02", "50", "Nails", ["Roof"]);
  await page.getByRole("link", { name: "Printable summary" }).click();
  await expect(page.getByTestId("receipt-images").getByRole("img", { name: "Receipt: Shingles" })).toBeVisible();
  await expect(page.getByTestId("attach-separately")).toContainText("inv.pdf");
  await expect(page.getByText("Please also find attached: inv.pdf.")).toBeVisible();
});
