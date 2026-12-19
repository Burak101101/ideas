import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { addItem, addPayment, addReceipt, createClaim, itemRow } from "./helpers";

test("CSV and printable summary match the screen", async ({ page }) => {
  await createClaim(page, { name: "Summary test", lossDate: "2026-07-01" });
  await addItem(page, "Roof", "20000", "5000");
  await addItem(page, "Sofa", "3000", "900", "contents");
  await addItem(page, "=cmd", "100", "10");
  await addPayment(page, "2026-08-15", "15000", ["Roof"]);
  await addPayment(page, "2026-08-15", "2100", ["Sofa"]);
  await addReceipt(page, "2026-09-20", "18000", "Roofer", ["Roof"]);
  await addReceipt(page, "2026-10-02", "2900", "New sofa", ["Sofa"]);
  const onScreenItems = await page.getByTestId("item-row").count();
  const total = await page.getByTestId("total-claimable").textContent();
  expect(total).toBe("$3,800.00");

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download claim summary (CSV)" }).click()]);
  expect(dl.suggestedFilename()).toBe("depreciation-claim-summary-test.csv");
  const all = readFileSync((await dl.path())!, "utf8").trim().split("\r\n");
  const lines = all.slice(all.findIndex((l) => l.startsWith("Item,Category,")));
  const body = lines.slice(1, -1);
  expect(body).toHaveLength(onScreenItems);
  expect(lines.at(-1)!.split(",")[6]).toBe("3800.00");
  expect(body.reduce((a, l) => a + Number(l.split(",")[6]), 0)).toBe(3800);
  expect(lines.join("\n")).toContain(`"'=cmd"`);

  await page.getByRole("link", { name: "Printable summary" }).click();
  await expect(page.getByTestId("summary-row")).toHaveCount(onScreenItems);
  await expect(page.getByTestId("summary-total")).toHaveText("$3,800.00");
  await expect(page.getByTestId("summary-row").filter({ hasText: "=cmd" })).toContainText("Missing receipt");
  await expect(page.getByRole("button", { name: "Print" })).toBeVisible();
  await page.getByRole("link", { name: "← Back" }).click();
  await expect(itemRow(page, "Roof")).toBeVisible();
});

test("receipt with attachment survives reload; oversize file rejected", async ({ page }) => {
  await createClaim(page, { name: "Attach", lossDate: "2026-07-01" });
  await addItem(page, "Roof", "1000", "100");
  const form = page.getByRole("form", { name: "Receipt form" });
  await form.getByLabel("Attachment (optional, ≤ 1 MB)").setInputFiles({ name: "big.pdf", mimeType: "application/pdf", buffer: Buffer.alloc(1_200_000) });
  await expect(form.getByRole("alert")).toContainText("1 MB or smaller");
  await form.getByLabel("Attachment (optional, ≤ 1 MB)").setInputFiles({ name: "invoice.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4 test") });
  await expect(form.getByText("invoice.pdf")).toBeVisible();
  await addReceipt(page, "2026-09-01", "950", "Roof repair", ["Roof"]);
  await page.reload();
  await expect(page.getByRole("link", { name: "invoice.pdf" })).toHaveAttribute("download", "invoice.pdf");
});

test("mobile: no horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await createClaim(page, { name: "Mobile", lossDate: "2026-07-01" });
  await addItem(page, "Roof", "20000", "5000");
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
