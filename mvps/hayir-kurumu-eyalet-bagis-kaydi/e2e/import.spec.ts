import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { confirmImport, open, stateRow, statesTable, uploadCsv } from "./helpers";

const EXAMPLE = readFileSync("public/example-donations.csv", "utf8");

test("example CSV: mapped columns give correct totals, counts and statuses per state", async ({ page }) => {
  await open(page);
  await uploadCsv(page, EXAMPLE, "example-donations.csv");
  const form = page.getByRole("form", { name: "Column mapping" });
  await expect(form.getByLabel("Date column")).toHaveValue("1");
  await expect(form.getByLabel("Amount column")).toHaveValue("3");
  await expect(form.getByLabel("Donor state column")).toHaveValue("5");
  await confirmImport(page);
  await expect(page.getByRole("status")).toContainText("Imported 23 donations from example-donations.csv — 1 rows skipped.");

  const ct = await stateRow(page, "Connecticut");
  expect(ct.slice(0, 3)).toEqual(["$52,500.00", "10", "Registration recommended"]);
  const ny = await stateRow(page, "New York");
  expect(ny.slice(0, 3)).toEqual(["$12,000.00", "8", "Below threshold — exemption filing required"]);
  const tx = await stateRow(page, "Texas");
  expect(tx.slice(0, 3)).toEqual(["$3,000.00", "4", "Not in rule table"]);
  await expect(page.getByRole("region", { name: "2. Where do your donors live?" })).toContainText("1 older or future-dated donations are not counted");

  // Every rule row links to its official source.
  const link = statesTable(page).getByRole("link", { name: "Official source for Connecticut" });
  await expect(link).toHaveAttribute("href", /^https:\/\/portal\.ct\.gov\//);
  await expect(page.getByRole("list", { name: "Rule table" }).getByRole("listitem")).toHaveCount(12);
  for (const item of await page.getByRole("list", { name: "Rule table" }).getByRole("listitem").all())
    await expect(item.getByRole("link", { name: "Official source" })).toHaveAttribute("href", /^https:\/\//);
});

test("the 'Try the example file' button loads the bundled CSV", async ({ page }) => {
  await open(page);
  await page.getByRole("button", { name: "Try the example file" }).click();
  await confirmImport(page);
  await expect(page.getByRole("status")).toContainText("Imported 23 donations");
});

test("manual column mapping for unusual headers; skipped rows are listed", async ({ page }) => {
  await open(page);
  await uploadCsv(page, "when,how much,where\n2026-03-01,30,PA\n2026-03-02,oops,PA\n");
  await confirmImport(page);
  await expect(page.getByRole("alert").filter({ hasText: /./ })).toContainText("Choose a column for: date, amount, state");
  const form = page.getByRole("form", { name: "Column mapping" });
  await form.getByLabel("Date column").selectOption({ label: "when" });
  await form.getByLabel("Amount column").selectOption({ label: "how much" });
  await form.getByLabel("Donor state column").selectOption({ label: "where" });
  await confirmImport(page);
  await expect(page.getByRole("status")).toContainText("Imported 1 donations");
  await page.getByText("Skipped rows (1)").click();
  await expect(page.getByText('Line 3: Unreadable amount "oops"')).toBeVisible();
  expect((await stateRow(page, "Pennsylvania")).slice(0, 3)).toEqual(["$30.00", "1", "Below threshold"]);
});
