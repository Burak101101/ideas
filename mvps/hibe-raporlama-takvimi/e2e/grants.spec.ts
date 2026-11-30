import { expect, test } from "@playwright/test";
import { addGrant, open } from "./helpers";

test("add, edit and delete a grant", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "River Community Fund", name: "Youth literacy", amount: "50,000", start: "2026-01-01", end: "2026-12-31" });
  const list = page.getByRole("list", { name: "Grants" });
  await expect(list.getByRole("listitem")).toHaveCount(1);
  await expect(list).toContainText("River Community Fund");
  await expect(list).toContainText("Youth literacy");
  await expect(list).toContainText("$50,000.00");
  await expect(list).toContainText("Jan 1, 2026 – Dec 31, 2026");

  await page.getByRole("button", { name: "Edit grant" }).click();
  const form = page.getByRole("form", { name: "Grant details" });
  await expect(form.getByLabel("Award amount ($)")).toHaveValue("50000.00");
  await form.getByLabel("Funder").fill("River Fund");
  await form.getByLabel("Award amount ($)").fill("60000");
  await form.getByRole("button", { name: "Save grant" }).click();
  await expect(list).toContainText("River Fund");
  await expect(list).not.toContainText("River Community Fund");
  await expect(list).toContainText("$60,000.00");

  await page.getByRole("button", { name: "Delete grant" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(list.getByRole("listitem")).toHaveCount(0);
  await expect(page.getByText("No grants yet")).toBeVisible();
});

test("grant form validates input", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Add grant" }).click();
  const form = page.getByRole("form", { name: "Grant details" });
  await form.getByLabel("Award amount ($)").fill("12.345");
  await form.getByLabel("Start date").fill("2026-06-01");
  await form.getByLabel("End date").fill("2026-01-01");
  await form.getByRole("button", { name: "Save grant" }).click();
  await expect(form.getByText("Enter the funder's name.")).toBeVisible();
  await expect(form.getByText("Use at most 2 decimal places.")).toBeVisible();
  await expect(form.getByText("End date must be on or after the start date.")).toBeVisible();
  await expect(page.getByRole("list", { name: "Grants" }).getByRole("listitem")).toHaveCount(0);
});
