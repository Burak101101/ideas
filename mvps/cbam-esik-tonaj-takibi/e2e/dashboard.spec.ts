import { test, expect } from "@playwright/test";
import { HEADER, THIS_YEAR, uploadCsv } from "./helpers";

const Y = THIS_YEAR;

test.describe.serial("current year at 42 t", () => {
  test("upload 42 t of in-scope goods", async ({ page }) => {
    await uploadCsv(page, Y, "q1.csv", [
      HEADER,
      `${Y}-01-12,A1,7318 15 90,20000,Alpha Customs`,
      `${Y}-02-08,B1,7601 10 00,12000,Beta Freight`,
      `${Y}-03-05,A2,2523 29 00,10000,Alpha Customs`,
      `${Y}-03-06,C1,0901 21 00,700,Beta Freight`,
    ]);
  });

  // Acceptance 3: 42 t → "8 t" remaining, 80% band and checklist; a ticked item stays ticked after reload.
  test("panel shows 8 t remaining, warning band and a persistent checklist", async ({ page }) => {
    await page.goto(`/?year=${Y}`);
    await expect(page.getByTestId("counted")).toHaveText("42 t");
    await expect(page.getByTestId("remaining")).toHaveText("8 t");
    await expect(page.getByTestId("pct")).toHaveText("84.0% used");
    await expect(page.getByTestId("warning-band")).toContainText("84.0% of the 50 t threshold used");
    await expect(page.getByRole("heading", { name: /checklist/ })).toBeVisible();
    const box = page.getByRole("checkbox", { name: /Apply for authorised CBAM declarant status/ });
    await expect(box).not.toBeChecked();
    await box.check();
    await expect(page.getByTestId("checklist-progress")).toHaveText("1 of 6 done");
    await page.waitForLoadState("networkidle");
    await page.reload();
    await expect(page.getByRole("checkbox", { name: /Apply for authorised CBAM declarant status/ })).toBeChecked();
    await expect(page.getByTestId("checklist-progress")).toHaveText("1 of 6 done");
  });

  // Acceptance 4: sector and broker breakdowns match the rows; projected date shown as a date.
  test("breakdowns are consistent and a forecast date is shown", async ({ page }) => {
    await page.goto(`/?year=${Y}`);
    const sector = page.getByTestId("by-sector");
    await expect(sector.locator("tbody tr")).toHaveText([/Iron & steel\s*1\s*20 t/, /Aluminium\s*1\s*12 t/, /Cement\s*1\s*10 t/]);
    await expect(sector.locator("tfoot")).toContainText("42 t");
    const broker = page.getByTestId("by-broker");
    await expect(broker.locator("tbody tr")).toHaveText([/Alpha Customs\s*2\s*30 t/, /Beta Freight\s*1\s*12 t/]);
    await expect(broker.locator("tfoot")).toContainText("42 t");
    await expect(page.getByTestId("forecast-date")).toHaveText(/^\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \d{4}$/);
    await expect(page.getByText(/Not counted: 0.7 t outside the threshold scope/)).toBeVisible();
  });

  // Acceptance 5: summary page shows the same totals, CN breakdown and row list.
  test("annual summary matches the dashboard", async ({ page }) => {
    await page.goto(`/summary?year=${Y}`);
    await expect(page.getByTestId("sum-counted")).toHaveText("42 t");
    await expect(page.getByTestId("sum-remaining")).toHaveText("8 t");
    await expect(page.getByTestId("sum-notcounted")).toHaveText("0.7 t");
    await expect(page.getByTestId("by-cn").locator("tbody tr")).toHaveText([/2523 29 00\s*Cement\s*1\s*10 t/, /7318 15 90\s*Iron & steel\s*1\s*20 t/, /7601 10 00\s*Aluminium\s*1\s*12 t/]);
    await expect(page.getByTestId("cn-total")).toHaveText("42 t");
    await expect(page.getByTestId("summary-rows").locator("tbody tr")).toHaveCount(4);
    await expect(page.getByTestId("generated")).toContainText(/Generated \d{4}-\d{2}-\d{2} \d{2}:\d{2} UTC/);
    await expect(page.getByRole("button", { name: "Print / save PDF" })).toBeVisible();
  });

  test("crossing 50 t shows the exceeded date and declaration", async ({ page }) => {
    await uploadCsv(page, Y, "q2.csv", [HEADER, `${Y}-04-02,D9,7308 90 59,9000,Alpha Customs`]);
    await page.goto(`/?year=${Y}`);
    await expect(page.getByTestId("remaining")).toHaveText("0 t");
    await expect(page.locator("main").getByRole("alert")).toContainText(`passed 50 t on 2 Apr ${Y} (declaration D9)`);
  });
});

test("year selector switches the dashboard and nav keeps the year", async ({ page }) => {
  await page.goto(`/?year=${Y}`);
  await page.getByRole("combobox", { name: "Year" }).selectOption(String(Y - 1));
  await expect(page).toHaveURL(new RegExp(`year=${Y - 1}`));
  await page.getByRole("link", { name: "Declarations" }).click();
  await expect(page).toHaveURL(new RegExp(`/declarations\\?year=${Y - 1}`));
});

test("no horizontal page scroll at 375 px", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  for (const p of ["/", "/declarations", "/summary"]) {
    await page.goto(`${p}?year=${Y}`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, p).toBeLessThanOrEqual(0);
  }
});
