import { expect, test } from "@playwright/test";
import { open, register } from "./helpers";

test("Connecticut filed 13 months ago is overdue with a $25/month late fee estimate", async ({ page }) => {
  await open(page);
  await register(page, "Connecticut", "2025-11-11");
  const overdue = page.getByRole("region", { name: "Overdue" });
  await expect(overdue).toContainText("Connecticut");
  await expect(overdue).toContainText("11 Nov 2026");
  await expect(overdue).toContainText("Estimated late fee: $25 (1 month × $25)");
});

test("a state filed 10 months ago is due within 90 days", async ({ page }) => {
  await open(page);
  await register(page, "Connecticut", "2026-02-11");
  const soon = page.getByRole("region", { name: "Due within 90 days" });
  await expect(soon).toContainText("Connecticut");
  await expect(soon).toContainText("11 Feb 2027");
  await expect(page.getByRole("region", { name: "Overdue" })).toHaveCount(0);
});

test("registered state shows documents, fee and next renewal", async ({ page }) => {
  await open(page);
  await register(page, "Connecticut", "2026-02-11");
  const card = page.getByRole("listitem", { name: "Connecticut", exact: true });
  await expect(card).toContainText("Next renewal: 11 Feb 2027");
  await expect(card).toContainText("financial report for the last fiscal year");
  await expect(card).toContainText("11 months after your fiscal year ends");
  await expect(card).toContainText("$50");
});

test("with a fiscal year end set, Connecticut uses its 11-months-after-FYE rule", async ({ page }) => {
  await open(page);
  await page.getByLabel("Fiscal year ends in").selectOption({ label: "December" });
  await register(page, "Connecticut", "2025-11-11");
  const overdue = page.getByRole("region", { name: "Overdue" });
  await expect(overdue).toContainText("30 Nov 2026");
  await expect(overdue).not.toContainText("approx.");
  await expect(overdue).toContainText("Estimated late fee: $25 (1 month × $25)");
});
