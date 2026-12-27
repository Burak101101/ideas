import { expect, test } from "@playwright/test";
import { day, newLease, newStatement, outcome } from "./helpers";

test("Ö1: a share rounded to two decimals does not start a dispute", async ({ page }) => {
  await newLease(page);
  await page.getByLabel("Building's leasable area").fill("30,000");
  await newStatement(page, [["Cleaning", "400,000"], ["Security", "100,000"]], "33,350");
  for (const pct of ["6.67", ""]) {
    await page.getByLabel("Your percentage on the statement").fill(pct);
    await expect(outcome(page)).toContainText("Possible overcharge$0.00");
    await expect(page.getByTestId("finding")).toContainText("lease share of 6.6667% rounded");
  }
  await page.getByRole("button", { name: "Create dispute letter" }).click();
  await expect(page.getByLabel("Letter text")).not.toHaveValue(/dispute/);
});

test("Ö2: text copied from a PDF uses the building column; unclear rows stay in the box", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [], "3,200");
  await page.getByRole("button", { name: "Paste several" }).click();
  await page.getByLabel("One cost per line").fill("Reconciliation 2025\nLandscaping $18,000.00 10.00% $1,800.00\nSecurity 14,000.00 1,400.00\nWindows 50 500.00\nCAM total 32,000");
  await page.getByRole("button", { name: "Add these costs" }).click();
  await expect(page.getByLabel("Cost 1 name")).toHaveValue("Landscaping");
  await expect(page.getByLabel("Cost 1 building total")).toHaveValue("$18,000.00");
  await expect(page.getByLabel("Cost 2 building total")).toHaveValue("14,000.00");
  await expect(page.getByTestId("line")).toHaveCount(2);
  await expect(page.getByText("Skipped: “Reconciliation 2025”, “CAM total 32,000”.")).toBeVisible();
  await expect(page.getByLabel("One cost per line")).toHaveValue("Windows 50 500.00");
  await expect(outcome(page)).toContainText("Possible overcharge$0.00");
});

test("Ö3: a part-year bill is questioned, then checked for the months entered", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [["Cleaning", "100,000"]], "6,000");
  await expect(outcome(page)).toContainText("If you were a tenant for only part of");
  await expect(outcome(page)).not.toContainText("nothing to dispute");
  await page.getByLabel("Time you were a tenant", { exact: true }).fill("6");
  await expect(outcome(page)).toContainText("(10.00% for 6 of 12 months)$5,000.00");
  await expect(outcome(page)).toContainText("Possible overcharge$1,000.00");
  await page.getByLabel("Unit for the time").selectOption("days");
  await page.getByLabel("Time you were a tenant", { exact: true }).fill("400");
  await expect(outcome(page)).toContainText("must be above 0 and up to 36");
});

test("Y1, Y2: an edited letter offers a new date and can be emptied", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [["Cleaning", "100,000"]], "12,000");
  await page.getByRole("button", { name: "Create dispute letter" }).click();
  const letter = page.getByLabel("Letter text");
  await letter.fill(`${await letter.inputValue()}\nMine`);
  await expect(page.getByText("This letter is dated")).toHaveCount(0);
  await page.clock.setFixedTime(new Date(`${day(8)}T12:00:00`));
  await page.reload();
  await expect(page.getByText("This letter is dated")).toBeVisible();
  await page.getByRole("button", { name: "Change it to today" }).click();
  const long = new Date(`${day(8)}T12:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  await expect(letter).toHaveValue(new RegExp(`${long}[^]*Mine$`));
  await expect(page.getByText("This letter is dated")).toHaveCount(0);
  await letter.fill("");
  await page.reload();
  await expect(letter).toHaveValue("");
  await page.getByRole("button", { name: "Discard edits" }).click();
  await expect(letter).toHaveValue(/Notice of dispute/);
});

test("Y4: a statement can keep its terms when the lease changes", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [["Cleaning", "100,000"]], "10,000");
  await page.getByRole("button", { name: "Keep these terms" }).click();
  await page.getByTestId("terms").getByRole("link", { name: "Open the lease" }).click();
  await page.getByLabel("Your floor area").fill("1,000");
  await page.goBack();
  await expect(page.getByTestId("terms")).toContainText("The lease now has different terms");
  await expect(outcome(page)).toContainText("Possible overcharge$0.00");
  await page.getByRole("button", { name: "Use the lease's current terms" }).click();
  await expect(outcome(page)).toContainText("Possible overcharge$5,000.00");
});
