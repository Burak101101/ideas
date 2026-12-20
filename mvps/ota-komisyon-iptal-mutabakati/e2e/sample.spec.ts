import { expect, test } from "@playwright/test";
import { count, row } from "./helpers";

test("sample data loads both tables and shows the match summary", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await expect(page.getByTestId("loaded-invoice")).toContainText("11 rows");
  await expect(page.getByTestId("loaded-pms")).toContainText("11 rows");
  await expect(count(page, "matched")).toHaveText("5");
  await expect(count(page, "suspect")).toHaveText("5");
  await expect(count(page, "notInPms")).toHaveText("1");
  await expect(count(page, "notOnInvoice")).toHaveText("1");
  await expect(row(page, "BK-1003").locator("[data-col=result]")).toHaveText("Suspect — cancelled");
});

test("clicking a summary card filters the table", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await page.getByTestId("count-notOnInvoice").click();
  await expect(page.getByTestId("result-row")).toHaveCount(1);
  await expect(row(page, "BK-1010")).toBeVisible();
  await page.getByTestId("count-notOnInvoice").click();
  await expect(page.getByTestId("result-row")).toHaveCount(12);
});
