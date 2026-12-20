import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("selected suspect lines total and export as a four-column CSV", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try with sample data" }).click();
  // BK-1003: cancelled, charged 31.50, expected 0. BK-1005: 18% vs 15%, charged 36.00, expected 30.00.
  await page.getByLabel("Select BK-1003").check();
  await page.getByLabel("Select BK-1005").check();
  await expect(page.getByTestId("selected-count")).toHaveText("2");
  await expect(page.getByTestId("overpaid-total")).toHaveText("37.50");

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  const text = await readFile((await dl.path())!, "utf8");
  expect(text.trim().split(/\r?\n/)).toEqual([
    "Reservation number,Reason,Expected commission,Charged commission",
    "BK-1003,cancelled,0.00,31.50",
    "BK-1005,rate mismatch,30.00,36.00",
  ]);
});

test("dispute text can be shown and copied", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await page.getByLabel("Currency").fill("EUR");
  await page.getByLabel("Select all suspect lines").check();
  await expect(page.getByTestId("selected-count")).toHaveText("5");
  await page.getByRole("button", { name: "Show text" }).click();
  await expect(page.getByLabel("Dispute text")).toHaveValue(/Reservation BK-1006: no-show\. Charged EUR 54\.00, expected EUR 18\.00/);
  await page.getByRole("button", { name: "Copy dispute text" }).click();
  await expect(page.getByRole("button", { name: "Copied" })).toBeVisible();
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip).toContain("Total requested: EUR 96.00");
});

test("buttons stay disabled until a line is selected", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await expect(page.getByRole("button", { name: "Download CSV" })).toBeDisabled();
  await expect(page.getByTestId("overpaid-total")).toHaveText("0.00");
});
