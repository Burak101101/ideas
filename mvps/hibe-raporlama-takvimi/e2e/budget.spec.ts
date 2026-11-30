import { expect, test } from "@playwright/test";
import { addGrant, open } from "./helpers";

test("budget line shows spent, remaining and percent", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "River Fund" });
  const sec = page.getByRole("region", { name: "Budget vs. actual" });
  await sec.getByLabel("Budget line").fill("Program supplies");
  await sec.getByLabel("Planned ($)").fill("1000");
  await sec.getByRole("button", { name: "Add line" }).click();

  await sec.getByLabel("Expense date").fill("2026-03-02");
  await sec.getByLabel("Line", { exact: true }).selectOption({ label: "Program supplies" });
  await sec.getByLabel("Amount ($)").fill("250");
  await sec.getByRole("button", { name: "Add expense" }).click();
  await sec.getByLabel("Amount ($)").fill("150");
  await sec.getByRole("button", { name: "Add expense" }).click();

  const row = sec.getByRole("row", { name: /Program supplies/ });
  await expect(row.getByRole("cell").nth(1)).toHaveText("$1,000.00");
  await expect(row.getByRole("cell").nth(2)).toHaveText("$400.00");
  await expect(row.getByRole("cell").nth(3)).toHaveText("$600.00");
  await expect(row.getByRole("cell").nth(4)).toContainText("40%");

  // removing an expense updates the line
  await sec.getByRole("list", { name: "Expenses" }).getByRole("button", { name: /Remove/ }).first().click();
  await expect(row.getByRole("cell").nth(2)).not.toHaveText("$400.00");
});

test("expense form is disabled until a budget line exists and validates amounts", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "River Fund" });
  const sec = page.getByRole("region", { name: "Budget vs. actual" });
  await expect(sec.getByRole("button", { name: "Add expense" })).toBeDisabled();
  await sec.getByLabel("Budget line").fill("Travel");
  await sec.getByLabel("Planned ($)").fill("abc");
  await sec.getByRole("button", { name: "Add line" }).click();
  await expect(sec.getByText("Enter a number.")).toBeVisible();
});
