import { expect, test } from "@playwright/test";
import { panel, row, setRate, upload } from "./helpers";

const all = "Select all suspect lines";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test("disputed lines are remembered and not selected again", async ({ page }) => {
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await page.getByLabel("Select BK-1003").check();
  await page.getByLabel("Select BK-1005").check();
  await page.getByRole("button", { name: "Mark as disputed" }).click();
  await expect(page.getByTestId("mark-totals")).toContainText("Disputed: 2 · 37.50");

  await page.reload();
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await expect(page.getByLabel("Dispute status of BK-1003")).toHaveValue("disputed");
  await page.getByLabel(all).check();
  await expect(page.getByTestId("selected-count")).toHaveText("3");
  await expect(page.getByLabel("Select BK-1003")).not.toBeChecked();
  await expect(page.getByTestId("overpaid-total")).toHaveText("58.50");

  await page.getByLabel("Dispute status of BK-1003").selectOption("credited");
  await expect(page.getByTestId("mark-totals")).toContainText("Credited: 1 · 31.50");
  await page.getByRole("button", { name: "Reset marks for these files" }).click();
  await expect(page.getByTestId("mark-totals")).toHaveCount(0);
  await expect(page.getByLabel("Dispute status of BK-1005")).toHaveValue("open");
});

test("search narrows the table and select all; hidden selections are reported", async ({ page }) => {
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await page.getByLabel("Select BK-1005").check();
  await page.getByLabel("Find a reservation").fill("1003");
  await expect(page.getByTestId("result-row")).toHaveCount(1);
  await expect(page.getByTestId("shown-count")).toHaveText("1 of 12 lines shown");
  await expect(page.getByTestId("hidden-selected")).toContainText("1 not shown");
  await page.getByLabel(all).check();
  await expect(page.getByTestId("selected-count")).toHaveText("2");
  await page.getByLabel("Find a reservation").fill("nothing");
  await expect(page.getByText("No lines match this search or filter.")).toBeVisible();
  await page.getByRole("button", { name: "Clear selection" }).click();
  await expect(page.getByTestId("selected-count")).toHaveText("0");
});

test("columns can be sorted", async ({ page }) => {
  await page.getByRole("button", { name: "Try with sample data" }).click();
  const first = page.getByTestId("result-row").first();
  await page.getByRole("button", { name: "Overpaid" }).click();
  await expect(first).toHaveAttribute("data-id", "BK-1006");
  await expect(page.getByRole("columnheader", { name: "Overpaid" })).toHaveAttribute("aria-sort", "descending");
  await page.getByRole("button", { name: "Reservation", exact: true }).click();
  await expect(first).toHaveAttribute("data-id", "BK-1001");
});

test("a rate below the contract is noted; repeated PMS rows are reported", async ({ page }) => {
  await setRate(page, "15");
  await upload(page, "invoice", "i.csv", "Reservation number,Amount,Commission\nT1,1000,120\nT2,1000,150\n");
  await upload(page, "pms", "p.csv", "Reservation number,Room total,Status\nT1,1000,Out\nT2,500,Out\nT2,500,Out\n");
  await expect(row(page, "T1")).toContainText("Charged below your contract rate");
  await expect(row(page, "T1")).toHaveAttribute("data-category", "matched");
  await expect(row(page, "T2")).not.toContainText("below your contract rate");
  await expect(panel(page, "pms").getByTestId("notes-pms")).toContainText("1 row is an exact copy");
});

test("the page does not scroll sideways on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await page.getByLabel(all).check();
  await page.getByRole("button", { name: "Mark as disputed" }).click();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375);
});
