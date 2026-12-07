import { test, expect } from "@playwright/test";
import { ensureMachine, createQuote, markWonAndRecord } from "./helpers";

test("32 actual hours against 26 quoted shows +23.1% on the job page", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  const url = await createQuote(page, { customer: "Actuals Co", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.25" }] });
  await page.getByRole("button", { name: "Mark won" }).click();
  await expect(page.getByTestId("status")).toHaveText("won");
  await page.getByLabel("Actual hours 1").fill("32");
  await expect(page.getByTestId("op-variance-1")).toHaveText("+23.1%");
  await page.getByRole("button", { name: "Save actuals" }).click();
  await expect(page.getByRole("status")).toContainText("job is complete");
  await page.reload();
  await expect(page.getByLabel("Actual hours 1")).toHaveValue("32");
  await expect(page.getByTestId("hours-variance")).toHaveText("+23.1%");
  await expect(page.getByTestId("cost-variance")).toHaveText("+23.1%");
  await expect(page.getByText("completed", { exact: true })).toBeVisible();
  expect(url).toMatch(/quotes\/\d+$/);
});

test("actuals cannot be entered before the quote is won", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await createQuote(page, { customer: "Pending Co", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.25" }] });
  await expect(page.getByLabel("Actual hours 1")).toHaveCount(0);
  await expect(page.getByText("Mark the quote as won")).toBeVisible();
});

test("a job that ran over its price is flagged as losing money", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  const url = await createQuote(page, { customer: "Overrun LLC", margin: "10", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.25" }] });
  await markWonAndRecord(page, url, ["40"]);
  await page.reload();
  await expect(page.getByText("This job lost money")).toBeVisible();
});
