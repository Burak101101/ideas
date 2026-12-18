import { expect, test } from "@playwright/test";
import { addPayment, claimRow, createClaim, open } from "./helpers";

test("deadline 180 days after last ACV payment; claim persists, edits and deletes", async ({ page }) => {
  await createClaim(page, { name: "12 Oak St", lossDate: "2026-07-01" });
  await expect(page.getByTestId("deadline")).toContainText("starts when you record the first ACV payment");
  await addPayment(page, "2026-08-15", "15000");
  await expect(page.getByTestId("deadline")).toContainText("Feb 11, 2027");
  await expect(page.getByTestId("deadline")).toContainText("55 days left");
  await expect(page.getByTestId("deadline")).toContainText("clock started Aug 15, 2026");

  await page.reload();
  await expect(page.getByTestId("deadline")).toContainText("Feb 11, 2027");
  await expect(page.getByTestId("payment-row")).toHaveCount(1);

  await page.getByRole("button", { name: "Edit claim" }).click();
  await page.getByLabel("Claim name").fill("12 Oak Street");
  await page.getByLabel("Time limit to claim depreciation").selectOption("365");
  await page.getByRole("button", { name: "Save claim" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "12 Oak Street" })).toBeVisible();
  await expect(page.getByTestId("deadline")).toContainText("Aug 15, 2027");

  await page.getByRole("link", { name: "← All claims" }).click();
  await expect(claimRow(page, "12 Oak Street")).toContainText("Aug 15, 2027");
  await claimRow(page, "12 Oak Street").getByRole("link").click();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete claim" }).click();
  await expect(page.getByText("No claims yet")).toBeVisible();
  await page.reload();
  await expect(page.getByText("No claims yet")).toBeVisible();
});

test("validation: future loss date and payment before loss", async ({ page }) => {
  await open(page);
  await page.getByLabel("Claim name").fill("X");
  await page.getByLabel("Date of loss").fill("2027-01-05");
  await page.getByRole("button", { name: "Create claim" }).click();
  await expect(page.getByRole("form", { name: "Create claim" }).getByRole("alert")).toContainText("cannot be in the future");
  await createClaim(page, { name: "Y", lossDate: "2026-07-01" });
  const form = page.getByRole("form", { name: "Payment form" });
  await form.getByLabel("Payment date").fill("2026-06-01");
  await form.getByLabel("Amount ($)").fill("100");
  await form.getByRole("button", { name: "Add payment" }).click();
  await expect(form.getByRole("alert")).toContainText("before the date of loss");
});
