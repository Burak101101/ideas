import { test, expect } from "@playwright/test";
import { HEADER, THIS_YEAR, addRow, uploadCsv } from "./helpers";

// Fixes from review 2026-12-09. Each test uses its own year so they don't affect the others.

test("K2: '1,500' / '12,000' are not silently read as 1.5 kg; choosing the format imports 13.5 t", async ({ page }) => {
  const lines = [HEADER, '2030-03-01,GB1,7318 15 90,"1,500",UK Forwarder', '2030-03-02,GB2,7604 21 00,"12,000",UK Forwarder'];
  await page.goto("/declarations?year=2030");
  const file = { name: "uk.csv", mimeType: "text/csv", buffer: Buffer.from(lines.join("\n")) };
  await page.getByLabel("CSV file").setInputFiles(file);
  await page.getByRole("button", { name: "Import into 2030" }).click();
  const alert = page.getByRole("form", { name: "Upload CSV" }).getByRole("alert");
  await expect(alert).toContainText("No valid rows found.");
  await expect(alert).toContainText('Line 2: net mass "1,500" is ambiguous');
  await expect(page.getByText("No rows for 2030.")).toBeVisible();

  await page.getByLabel("CSV file").setInputFiles(file);
  await page.getByLabel("Number format").selectOption("dot-decimal");
  await page.getByRole("button", { name: "Import into 2030" }).click();
  await expect(page.getByRole("status")).toContainText("Imported 2 rows from uk.csv.");
  await page.goto("/?year=2030");
  await expect(page.getByTestId("counted")).toHaveText("13.5 t");
});

test("K1: a 3,000 t row is rejected on upload and by hand; the year keeps working", async ({ page }) => {
  await uploadCsv(page, 2031, "big.csv", [HEADER, "2031-03-01,X1,7208 51 20,3000000,Big", "2031-03-02,X2,7208 51 20,1000,Big"]);
  await expect(page.getByRole("status")).toContainText("Imported 1 row from big.csv. 1 line skipped:");
  await expect(page.getByRole("status")).toContainText('Line 2: net mass "3000000" kg is above 2,000 t');
  await addRow(page, { date: "2031-04-01", cn: "7208", kg: "2500000" });
  await expect(page.getByRole("form", { name: "Add row" }).getByRole("alert")).toContainText("above 2,000 t");
  for (const p of ["/", "/declarations", "/summary"]) {
    const res = await page.goto(`${p}?year=2031`);
    expect(res?.status(), p).toBe(200);
  }
  await page.goto("/?year=2031");
  await expect(page.getByTestId("counted")).toHaveText("1 t");
});

test("Ö1: the same line from a broker (TARIC) and a forwarder (CN) is counted once", async ({ page }) => {
  await uploadCsv(page, 2032, "broker.csv", ["date,mrn,taric,net_mass_kg,broker", "2032-06-01,32DE0099,7318159000,4000,Broker A"]);
  await uploadCsv(page, 2032, "forwarder.csv", ["date,declaration_no,cn_code,net_mass_kg,forwarder", "2032-06-01,32DE0099,7318 15 90,4000,Forwarder B"]);
  await expect(page.getByRole("status")).toContainText("1 marked as duplicate and not counted.");
  await page.goto("/?year=2032");
  await expect(page.getByTestId("counted")).toHaveText("4 t");
});

test("Ö2: a 'Declaration date' column does not overwrite the declaration number", async ({ page }) => {
  await uploadCsv(page, 2033, "dates.csv", ["Declaration date,Declaration no,CN code,Net mass,Broker", "2033-02-01,D-77,7318 15 90,500,A"]);
  const row = page.getByTestId("row");
  await expect(row).toHaveCount(1);
  await expect(row.locator("td").nth(1)).toHaveText("D-77");
});

test("Ö3: importer name and EORI are saved and shown on the annual summary", async ({ page }) => {
  await page.goto("/summary?year=2033");
  await expect(page.getByTestId("importer")).toContainText("Importer: not set · EORI: not set");
  const f = page.getByRole("form", { name: "Importer details" });
  await f.getByLabel("Company name").fill("Example Fasteners GmbH");
  await f.getByLabel("EORI number").fill("12345");
  await f.getByRole("button", { name: "Save details" }).click();
  await expect(f.getByRole("alert")).toContainText("EORI must start with a 2-letter country code");
  await f.getByLabel("EORI number").fill("de 1234 5678 9012");
  await f.getByRole("button", { name: "Save details" }).click();
  await expect(f.getByRole("status")).toContainText("Importer details saved.");
  await page.reload();
  await expect(page.getByTestId("importer")).toHaveText("Importer: Example Fasteners GmbH · EORI: DE123456789012");
});

test("Y1: a very long broker name does not make the dashboard scroll sideways at 375 px", async ({ page }) => {
  await uploadCsv(page, 2034, "long.csv", [HEADER, `2034-01-10,L1,7318,1000,${"B".repeat(80)}`]);
  await page.setViewportSize({ width: 375, height: 740 });
  for (const p of ["/", "/declarations", "/summary"]) {
    await page.goto(`${p}?year=2034`);
    const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(over, p).toBeLessThanOrEqual(0);
  }
});

test("Y2: an invalid ?year= redirects to the year that is shown", async ({ page }) => {
  await page.goto("/?year=abc");
  await expect(page).toHaveURL(new RegExp(`/\\?year=${THIS_YEAR}$`));
  await page.goto("/declarations?year=1999");
  await expect(page).toHaveURL(new RegExp(`/declarations\\?year=${THIS_YEAR}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Declarations — ${THIS_YEAR}`);
});
