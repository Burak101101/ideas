import { expect, test } from "@playwright/test";
import { addJob, importCsv, jobRow, open, openMatch, payRow, tab } from "./helpers";

async function importRows(page: import("@playwright/test").Page, rows: string[]) {
  await importCsv(page, "Date,Description,Amount\n" + rows.join("\n"));
  await page.getByRole("region", { name: "Import bank CSV" }).getByRole("button", { name: "Import payments" }).click();
}

test("exact-amount candidates; assigning marks the job Paid", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-10", company: "Harbor Closings", order: "A150", fee: "150" });
  await addJob(page, { date: "2026-11-10", company: "Harbor Closings", order: "B200", fee: "200" });
  await addJob(page, { date: "2026-11-28", company: "Harbor Closings", order: "LATE150", fee: "150" });
  await importRows(page, ["11/20/2026,ACH HARBOR CLOSINGS,150.00"]);

  const panel = await openMatch(page, "ACH HARBOR");
  const sugg = panel.getByRole("list", { name: "Suggested jobs" });
  await expect(sugg).toContainText("A150");
  await expect(sugg).not.toContainText("B200");
  await expect(sugg).not.toContainText("LATE150");
  await sugg.getByRole("listitem").filter({ hasText: "A150" }).getByRole("button", { name: "Assign" }).click();
  await expect(payRow(page, "ACH HARBOR")).toContainText("Fully assigned");

  await tab(page, "Jobs");
  await expect(jobRow(page, "A150")).toContainText("Paid");
  await expect(jobRow(page, "B200")).toContainText("Unpaid");
});

test("batch payment split across two jobs; leftovers and partial payments", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-01", company: "Blue Key Escrow", order: "K150", fee: "150" });
  await addJob(page, { date: "2026-11-02", company: "Blue Key Escrow", order: "K100", fee: "100" });
  await addJob(page, { date: "2026-11-03", company: "Ridge Title", order: "R200", fee: "200" });
  await importRows(page, [
    "11/20/2026,BLUE KEY BATCH,250.00",
    "11/21/2026,BLUE KEY SECOND,250.00",
    "11/22/2026,RIDGE PARTIAL,120.00",
  ]);

  // Partial: 150 of 250 assigned → 100 unassigned
  let panel = await openMatch(page, "BLUE KEY SECOND");
  await panel.getByLabel(/Amount for Blue Key Escrow #K150/).fill("150");
  await panel.getByRole("button", { name: "Assign split" }).click();
  await expect(payRow(page, "BLUE KEY SECOND")).toContainText("$100.00 unassigned");
  await panel.getByRole("button", { name: /Unassign/ }).click();
  await expect(payRow(page, "BLUE KEY SECOND")).toContainText("$250.00 unassigned");

  // Full split 150 + 100
  panel = await openMatch(page, "BLUE KEY BATCH");
  await expect(panel.getByRole("list", { name: "Batch suggestions" })).toContainText("K150");
  await panel.getByLabel(/Amount for Blue Key Escrow #K150/).fill("150");
  await panel.getByLabel(/Amount for Blue Key Escrow #K100/).fill("100");
  await expect(panel.getByText("Assigning $250.00 of $250.00")).toBeVisible();
  await panel.getByRole("button", { name: "Assign split" }).click();
  await expect(payRow(page, "BLUE KEY BATCH")).toContainText("Fully assigned");

  // Over-assigning is refused
  panel = await openMatch(page, "RIDGE PARTIAL");
  await panel.getByLabel(/Amount for Ridge Title #R200/).fill("130");
  await panel.getByRole("button", { name: "Assign split" }).click();
  await expect(panel.getByRole("alert")).toContainText("more than the $120.00 left");
  await panel.getByLabel(/Amount for Ridge Title #R200/).fill("120");
  await panel.getByRole("button", { name: "Assign split" }).click();

  await tab(page, "Jobs");
  await expect(jobRow(page, "K150")).toContainText("Paid");
  await expect(jobRow(page, "K100")).toContainText("Paid");
  await expect(jobRow(page, "R200")).toContainText("Partly paid");
  await expect(jobRow(page, "R200")).toContainText("$80.00 owed");
});

test("batch suggestion can be assigned in one click", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-01", company: "Blue Key Escrow", order: "K150", fee: "150" });
  await addJob(page, { date: "2026-11-02", company: "Blue Key Escrow", order: "K100", fee: "100" });
  await importRows(page, ["11/20/2026,BLUE KEY BATCH,250.00"]);
  const panel = await openMatch(page, "BLUE KEY BATCH");
  await panel.getByRole("list", { name: "Batch suggestions" }).getByRole("button", { name: "Assign all" }).first().click();
  await expect(payRow(page, "BLUE KEY BATCH")).toContainText("Fully assigned");
});
