import { expect, test } from "@playwright/test";
import { addItem, addPayment, addReceipt, claimRow, createClaim, open } from "./helpers";

test("warning badge 20 days out, none 60 days out", async ({ page }) => {
  await createClaim(page, { name: "Soon", lossDate: "2026-07-11", start: "loss" }); // deadline 2027-01-07
  await addItem(page, "Roof", "20000", "5000");
  await addItem(page, "Fence", "4000", "1000");
  await addPayment(page, "2026-08-15", "15000", ["Roof"]);
  await addReceipt(page, "2026-09-20", "18000", "Roofer", ["Roof"]);
  await expect(page.getByTestId("deadline-badge")).toHaveText("20 days left");
  await expect(page.getByTestId("claim-alert")).toContainText("Claim $3,000.00 now");
  await expect(page.getByTestId("claim-alert")).toContainText("1 item still missing a receipt");

  await createClaim(page, { name: "Later", lossDate: "2026-08-20", start: "loss" }); // deadline 2027-02-16
  await open(page);
  await expect(claimRow(page, "Soon").getByTestId("deadline-badge")).toHaveText("20 days left");
  await expect(claimRow(page, "Soon").getByTestId("claim-alert")).toContainText("$3,000.00");
  await expect(claimRow(page, "Later")).toContainText("Feb 16, 2027");
  await expect(claimRow(page, "Later").getByTestId("deadline-badge")).toHaveCount(0);
});
