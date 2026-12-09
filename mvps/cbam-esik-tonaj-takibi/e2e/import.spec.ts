import { test, expect } from "@playwright/test";
import { HEADER, uploadCsv } from "./helpers";

// Acceptance 1: 5-row CSV (7318 bolts, 7601 aluminium, 0901 coffee, one repeated row) → 5 rows listed,
// repeat marked duplicate and not counted, 0901 out of scope.
test("CSV import lists rows, flags the duplicate and the out-of-scope code", async ({ page }) => {
  await uploadCsv(page, 2024, "broker-a.csv", [
    HEADER,
    "2024-01-15,24DE0001,7318 15 90,1200,Alpha Customs",
    "2024-02-03,24DE0002,7601 10 00,800,Beta Freight",
    "2024-02-03,24DE0003,0901 21 00,300,Beta Freight",
    "2024-03-10,24DE0004,2523 29 00,2500,Alpha Customs",
    "2024-01-15,24DE0001,7318 15 90,1200,Alpha Customs",
  ]);
  await expect(page.getByRole("status")).toContainText("Imported 5 rows from broker-a.csv. 1 marked as duplicate and not counted.");
  const rows = page.getByTestId("row");
  await expect(rows).toHaveCount(5);
  await expect(page.getByText("Duplicate · not counted")).toHaveCount(1);
  const coffee = rows.filter({ hasText: "0901 21 00" });
  await expect(coffee).toContainText("Out of scope");
  await expect(rows.filter({ hasText: "7318 15 90" }).first()).toContainText("In scope · Iron & steel");
  await expect(rows.filter({ hasText: "7601 10 00" })).toContainText("In scope · Aluminium");

  // total counts 1200 + 800 + 2500 kg only (duplicate and coffee excluded)
  await page.goto("/?year=2024");
  await expect(page.getByTestId("counted")).toHaveText("4.5 t");
  await expect(page.getByTestId("remaining")).toHaveText("45.5 t");
});

test("bad lines are reported, valid lines imported; deleting an upload removes its rows", async ({ page }) => {
  await uploadCsv(page, 2023, "mixed.csv", [
    "Datum;Declaration No;CN code;Net mass (kg);Broker",
    "05.03.2023;23X1;7308 90 59;1.250,5;Gamma",
    "06.03.2022;23X2;7308;10;Gamma",
    "07.03.2023;23X3;73A8;10;Gamma",
  ]);
  const status = page.getByRole("status");
  await expect(status).toContainText("Imported 1 row from mixed.csv. 2 lines skipped:");
  await expect(status).toContainText("Line 3: date 2022-03-06 is not in 2023");
  await expect(status).toContainText('Line 4: invalid CN code "73A8"');
  await expect(page.getByTestId("row")).toHaveCount(1);
  await expect(page.getByTestId("row")).toContainText("1,250.5 kg");

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete upload" }).click();
  await expect(page.getByText("No rows for 2023.")).toBeVisible();
});

test("a file without required columns is rejected with a clear message", async ({ page }) => {
  await page.goto("/declarations?year=2023");
  await page.getByLabel("CSV file").setInputFiles({ name: "x.csv", mimeType: "text/csv", buffer: Buffer.from("foo,bar\n1,2") });
  await page.getByRole("button", { name: "Import into 2023" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Missing column(s): date, CN code, net mass (kg)");
});
