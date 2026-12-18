import { expect, test } from "@playwright/test";
import { addItem, addPayment, addReceipt, col, createClaim, itemRow } from "./helpers";

test("paid, holdback and claimable per item and in totals", async ({ page }) => {
  await createClaim(page, { name: "Hail 2026", lossDate: "2026-07-01" });
  await addItem(page, "Roof", "20,000", "5,000");
  await addPayment(page, "2026-08-15", "15000", ["Roof"]);
  await expect(col(page, "Roof", "paid")).toHaveText("$15,000.00");
  await expect(col(page, "Roof", "holdback")).toHaveText("$5,000.00");
  await expect(page.getByTestId("total-paid")).toHaveText("$15,000.00");
  await expect(page.getByTestId("total-holdback")).toHaveText("$5,000.00");

  await addItem(page, "Gutters", "2,000", "400");
  await addReceipt(page, "2026-09-20", "18000", "Roofer final invoice", ["Roof"]);
  await expect(col(page, "Roof", "claimable")).toHaveText("$3,000.00");
  await expect(col(page, "Gutters", "docs")).toHaveText("Missing receipt");
  await expect(col(page, "Roof", "docs")).not.toContainText("Missing");

  await page.getByRole("button", { name: "Edit receipt Roofer final invoice" }).click();
  await page.getByRole("form", { name: "Receipt form" }).getByLabel("Amount spent ($)").fill("21000");
  await page.getByRole("button", { name: "Save receipt" }).click();
  await expect(col(page, "Roof", "claimable")).toHaveText("$5,000.00");
  await expect(page.getByTestId("total-claimable")).toHaveText("$5,000.00");

  await page.reload();
  await expect(col(page, "Roof", "claimable")).toHaveText("$5,000.00");

  await page.getByRole("button", { name: "Edit item Gutters" }).click();
  await page.getByLabel("Depreciation ($)").fill("3000");
  await page.getByRole("button", { name: "Save item" }).click();
  await expect(page.getByRole("form", { name: "Line item form" }).getByRole("alert")).toContainText("cannot be larger");
  await page.getByRole("button", { name: "Cancel" }).click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete item Gutters" }).click();
  await expect(itemRow(page, "Gutters")).toHaveCount(0);
});
