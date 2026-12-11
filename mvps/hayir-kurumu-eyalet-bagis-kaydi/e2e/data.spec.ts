import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { confirmImport, open, register, uploadCsv } from "./helpers";

test("ics download contains a VEVENT for each registered state", async ({ page }) => {
  await open(page);
  await register(page, "Connecticut", "2026-02-11");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download .ics" }).click()]);
  expect(dl.suggestedFilename()).toBe("charity-renewals.ics");
  const text = readFileSync((await dl.path())!, "utf8");
  expect(text).toMatch(/^BEGIN:VCALENDAR\r\n/);
  expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(1);
  expect(text).toContain("DTSTART;VALUE=DATE:20270211");
  expect(text).toContain("SUMMARY:Charity registration renewal due: Connecticut");
});

test("data survives reload, and JSON export → clear → import restores it", async ({ page }) => {
  await open(page);
  await uploadCsv(page, "Date,Amount,State\n2026-05-01,100,CT\n2026-05-02,50,NY\n");
  await confirmImport(page);
  await register(page, "Connecticut", "2026-03-01");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Registered in Connecticut" })).toBeChecked();
  await expect(page.getByRole("listitem", { name: "Connecticut", exact: true }).getByLabel("Last registration or renewal filed")).toHaveValue("2026-03-01");

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const backup = readFileSync((await dl.path())!, "utf8");

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Clear all data" }).click();
  await expect(page.getByRole("checkbox", { name: "Registered in Connecticut" })).not.toBeChecked();
  await expect(page.getByRole("region", { name: "Overdue" })).toHaveCount(0);

  await page.getByLabel("Backup JSON file").setInputFiles({ name: "b.json", mimeType: "application/json", buffer: Buffer.from(backup) });
  await expect(page.getByText("Restored 2 donations and 1 registrations.")).toBeVisible();
  await expect(page.getByRole("checkbox", { name: "Registered in Connecticut" })).toBeChecked();
  await expect(page.getByRole("listitem", { name: "Connecticut", exact: true }).getByLabel("Last registration or renewal filed")).toHaveValue("2026-03-01");
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Registered in Connecticut" })).toBeChecked();
});

test("a foreign JSON file is rejected without changing data", async ({ page }) => {
  await open(page);
  await register(page, "Connecticut", "2026-03-01");
  await page.getByLabel("Backup JSON file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"hello":1}') });
  await expect(page.getByRole("alert").filter({ hasText: /./ })).toContainText("not an export");
  await expect(page.getByRole("checkbox", { name: "Registered in Connecticut" })).toBeChecked();
});
