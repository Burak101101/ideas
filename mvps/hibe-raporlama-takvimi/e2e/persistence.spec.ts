import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { addGrant, addReport, open, selectGrant, upcoming } from "./helpers";

test("data survives reload; JSON export → clear → import restores it", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "River Fund", name: "Youth literacy" });
  await addReport(page, { due: "2026-12-07", title: "Interim" });
  const sec = page.getByRole("region", { name: "Budget vs. actual" });
  await sec.getByLabel("Budget line").fill("Staff");
  await sec.getByLabel("Planned ($)").fill("1000");
  await sec.getByRole("button", { name: "Add line" }).click();
  await sec.getByLabel("Expense date").fill("2026-03-02");
  await sec.getByLabel("Amount ($)").fill("250");
  await sec.getByRole("button", { name: "Add expense" }).click();

  await page.reload();
  await expect(page.getByRole("list", { name: "Grants" })).toContainText("River Fund");
  await expect(upcoming(page)).toHaveCount(1);
  await expect(upcoming(page).first()).toContainText("Interim");

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const path = (await dl.path())!;
  const json = JSON.parse(await readFile(path, "utf8"));
  expect(json.grants).toHaveLength(1);

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Clear all data" }).click();
  await expect(page.getByText("No grants yet")).toBeVisible();
  await expect(upcoming(page)).toHaveCount(0);
  await page.reload();
  await expect(page.getByText("No grants yet")).toBeVisible();

  await page.getByLabel("Import JSON").setInputFiles(path);
  await expect(page.getByRole("status")).toContainText("Imported 1 grant");
  await expect(page.getByRole("list", { name: "Grants" })).toContainText("River Fund");
  await expect(upcoming(page).first()).toContainText("Interim");
  await selectGrant(page, "River Fund");
  const row = page.getByRole("region", { name: "Budget vs. actual" }).getByRole("row", { name: /Staff/ });
  await expect(row.getByRole("cell").nth(2)).toHaveText("$250.00");
});

test("importing a bad file shows an error and keeps current data", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "River Fund" });
  await page.getByLabel("Import JSON").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"hello":1}') });
  await expect(page.getByRole("alert").filter({ hasText: "not an export" })).toBeVisible();
  await expect(page.getByRole("list", { name: "Grants" })).toContainText("River Fund");
});
