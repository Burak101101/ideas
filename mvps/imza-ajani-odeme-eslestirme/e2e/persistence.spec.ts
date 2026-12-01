import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { addJob, importCsv, jobRow, jobs, open, openMatch, payments, tab } from "./helpers";

test("data survives reload; export → clear → import restores it", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-10", company: "Harbor Closings", order: "A150", fee: "150" });
  await importCsv(page, "Date,Description,Amount\n11/20/2026,ACH HARBOR,150.00\n");
  await page.getByRole("region", { name: "Import bank CSV" }).getByRole("button", { name: "Import payments" }).click();
  const panel = await openMatch(page, "ACH HARBOR");
  await panel.getByRole("list", { name: "Suggested jobs" }).getByRole("button", { name: "Assign" }).click();

  await page.reload();
  await tab(page, "Jobs");
  await expect(jobRow(page, "A150")).toContainText("Paid");
  await tab(page, "Payments");
  await expect(payments(page)).toHaveCount(1);

  await tab(page, "Backup");
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export JSON" }).click()]);
  const path = (await dl.path())!;
  expect(JSON.parse(await readFile(path, "utf8")).ledger.jobs).toHaveLength(1);

  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Clear all data" }).click();
  await tab(page, "Jobs");
  await expect(jobs(page)).toHaveCount(0);
  await page.reload();
  await tab(page, "Jobs");
  await expect(jobs(page)).toHaveCount(0);

  await tab(page, "Backup");
  await page.getByLabel("Import JSON").setInputFiles(path);
  await expect(page.getByRole("status")).toContainText("Imported 1 job and 1 payment");
  await tab(page, "Jobs");
  await expect(jobRow(page, "A150")).toContainText("Paid");
});

test("bad import file shows an error and keeps data", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-10", company: "Harbor Closings", fee: "150" });
  await tab(page, "Backup");
  await page.getByLabel("Import JSON").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from('{"x":1}') });
  await expect(page.getByRole("alert").filter({ hasText: "not an export" })).toBeVisible();
  await tab(page, "Jobs");
  await expect(jobs(page)).toHaveCount(1);
});
