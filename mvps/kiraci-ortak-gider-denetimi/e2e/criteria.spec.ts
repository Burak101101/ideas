import { expect, test } from "@playwright/test";
import { day, newLease, newStatement, outcome } from "./helpers";

test("1: 10% share of $100,000 is $10,000, billing $12,000 flags $2,000", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [["Maintenance", "100,000"]], "12,000");
  await expect(outcome(page)).toContainText("Your share under the lease (10.00%)$10,000.00");
  await expect(outcome(page)).toContainText("Possible overcharge$2,000.00");
  await expect(page.getByTestId("finding")).toContainText("Wrong share percentage");
});

test("2: a line named in the exclusions is flagged and its share counted", async ({ page }) => {
  await newLease(page, { exclusions: "roof replacement" });
  await newStatement(page, [["Cleaning", "50,000"], ["Roof replacement", "20,000"]], "7,000");
  await expect(page.getByTestId("line").nth(1)).toContainText("Excluded cost: “roof replacement”");
  await expect(page.getByTestId("line").nth(0)).not.toContainText("Excluded cost");
  await expect(outcome(page)).toContainText("Possible overcharge$2,000.00");
});

test("3: a 5% cap on $50,000 with $56,000 flags $3,500 and the tenant's $350", async ({ page }) => {
  await newLease(page, { cap: "5" });
  await newStatement(page, [["Cleaning", "56,000"]], "5,600");
  await expect(outcome(page)).toContainText("cap was not checked");
  await page.getByLabel("Last year's controllable total").fill("50,000");
  await expect(page.getByTestId("finding")).toContainText("$3,500.00 over for the building");
  await expect(outcome(page)).toContainText("Possible overcharge$350.00");
  await expect(page.getByTestId("line")).toContainText("Counts toward the cap overrun");
});

test("4: 60 days, received 50 days ago shows the date and 10 days left, highlighted in the list", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [["Cleaning", "1,000"]], "100");
  await page.getByLabel("Date you received it").fill(day(-50));
  const due = new Date(`${day(10)}T12:00:00`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  await expect(page.getByTestId("deadline")).toContainText("10 days left");
  await expect(page.getByTestId("deadline")).toContainText(due);
  await page.getByRole("link", { name: "All leases" }).click();
  const row = page.getByTestId("statement-row");
  await expect(row.locator('[data-level="soon"]')).toHaveText("10 days left");
  await row.getByRole("link").click();
  await page.getByLabel("Date you received it").fill(day(-70));
  await expect(page.getByTestId("deadline").locator('[data-level="late"]')).toHaveText("Deadline passed 10 days ago");
  await page.getByLabel("Date you sent the notice").fill(day(-20));
  await expect(page.getByTestId("deadline")).toContainText("Notice sent");
});

test("5: the letter lists every finding and the total; data survives a reload", async ({ page }) => {
  await newLease(page, { cap: "5", exclusions: "roof replacement" });
  await newStatement(page, [["Cleaning", "56,000"], ["Roof replacement", "20,000"]], "9,120");
  await page.getByLabel("Last year's controllable total").fill("50,000");
  await page.getByRole("button", { name: "Create dispute letter" }).click();
  const letter = page.getByLabel("Letter text");
  for (const x of ["Roof replacement: $2,000.00", "yearly cap: $350.00", "Wrong share percentage: $1,520.00", "Total in dispute: $3,870.00"])
    await expect(letter).toHaveValue(new RegExp(x.replace(/[$.]/g, "\\$&")));
  await page.reload();
  await expect(page.getByLabel("Cost 2 name")).toHaveValue("Roof replacement");
  await expect(page.getByLabel("Your share as billed")).toHaveValue("9,120");
  await expect(outcome(page)).toContainText("$3,870.00");
  await page.getByRole("link", { name: "Corner shop" }).click();
  await expect(page.getByLabel("Your floor area")).toHaveValue("2,000");
  await expect(page.getByLabel("Costs your lease excludes")).toHaveValue("roof replacement");
});
