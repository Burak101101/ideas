import { expect, test } from "@playwright/test";
import { addJob, importCsv, open, openMatch, tab } from "./helpers";

test("overdue list by company and average days to pay", async ({ page }) => {
  await open(page); // today = 2026-11-30
  await addJob(page, { date: "2026-10-16", company: "Harbor Closings", order: "OLD45", fee: "150" });
  await addJob(page, { date: "2026-11-20", company: "Harbor Closings", order: "NEW10", fee: "150" });
  await addJob(page, { date: "2026-10-01", company: "Ridge Title", order: "R1", fee: "100" });
  await addJob(page, { date: "2026-10-05", company: "Ridge Title", order: "R2", fee: "125" });
  await importCsv(page, "Date,Description,Amount\n10/21/2026,RIDGE ONE,100.00\n10/25/2026,RIDGE TWO,125.00\n");
  await page.getByRole("region", { name: "Import bank CSV" }).getByRole("button", { name: "Import payments" }).click();
  for (const [p, j] of [["RIDGE ONE", "R1"], ["RIDGE TWO", "R2"]]) {
    const panel = await openMatch(page, p);
    await panel.getByRole("list", { name: "Suggested jobs" }).getByRole("listitem").filter({ hasText: j }).getByRole("button", { name: "Assign" }).click();
  }

  await tab(page, "Overdue");
  await expect(page.getByLabel("Overdue after (days)")).toHaveValue("30");
  const group = page.getByRole("region", { name: "Overdue: Harbor Closings" });
  await expect(group).toContainText("OLD45");
  await expect(group).toContainText("45 days");
  await expect(group).not.toContainText("NEW10");
  await expect(page.getByRole("region", { name: "Overdue: Ridge Title" })).toHaveCount(0);

  const stats = page.getByRole("table", { name: "Company payment times" });
  await expect(stats.getByRole("row", { name: /Ridge Title/ })).toContainText("20 days");
  await expect(stats.getByRole("row", { name: /Harbor Closings/ })).toContainText("—");

  await page.getByLabel("Overdue after (days)").fill("5");
  await expect(group).toContainText("NEW10");
  await page.reload();
  await tab(page, "Overdue");
  await expect(page.getByLabel("Overdue after (days)")).toHaveValue("5");
});
