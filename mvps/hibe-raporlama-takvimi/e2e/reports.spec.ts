import { expect, test } from "@playwright/test";
import { addGrant, addReport, open, selectGrant, upcoming } from "./helpers";

test("due-soon and overdue flags, cleared when submitted", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "River Fund" });
  await addReport(page, { kind: "Narrative", due: "2026-12-07" }); // today + 7
  await addReport(page, { kind: "Financial", due: "2026-11-20" }); // past

  const rows = upcoming(page);
  await expect(rows).toHaveCount(2);
  const overdue = rows.nth(0);
  const soon = rows.nth(1);
  await expect(overdue).toContainText("Financial report");
  await expect(overdue).toContainText("Overdue");
  await expect(overdue).toContainText("10 days late");
  await expect(soon).toContainText("Narrative report");
  await expect(soon).toContainText("Due soon");
  await expect(soon).toContainText("in 7 days");
  await expect(page.getByTestId("summary-overdue")).toHaveText("1");
  await expect(page.getByTestId("summary-soon")).toHaveText("1");

  await overdue.getByRole("checkbox", { name: /Submitted/ }).check();
  await expect(overdue).not.toContainText("Overdue");
  await expect(overdue).toContainText("Submitted");
  await soon.getByRole("checkbox", { name: /Submitted/ }).check();
  await expect(soon).not.toContainText("Due soon");
  await expect(page.getByTestId("summary-overdue")).toHaveText("0");

  // a report further out than 14 days has no flag
  await addReport(page, { due: "2027-02-01" });
  await expect(upcoming(page).nth(2)).not.toContainText(/Due soon|Overdue/);
});

test("upcoming list merges reports of two grants in date order", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "Alpha Foundation" });
  await addReport(page, { due: "2027-01-15", title: "Final report" });
  await addReport(page, { kind: "Financial", due: "2026-12-10" });
  await addGrant(page, { funder: "Beta Trust" });
  await addReport(page, { due: "2026-12-20", title: "Interim" });

  const rows = upcoming(page);
  await expect(rows).toHaveCount(3);
  await expect(rows.nth(0)).toContainText("Alpha Foundation");
  await expect(rows.nth(0)).toContainText("Dec 10, 2026");
  await expect(rows.nth(1)).toContainText("Beta Trust");
  await expect(rows.nth(1)).toContainText("Interim");
  await expect(rows.nth(2)).toContainText("Alpha Foundation");
  await expect(rows.nth(2)).toContainText("Final report");

  // selecting a grant from the list shows only its reports in the detail panel
  await selectGrant(page, "Alpha Foundation");
  await expect(page.getByRole("region", { name: "Reports for this grant" }).getByRole("listitem")).toHaveCount(2);
});

test("a report can be removed", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "Oak Trust" });
  await addReport(page, { due: "2026-12-07" });
  await page.getByRole("region", { name: "Reports for this grant" }).getByRole("button", { name: /Remove/ }).click();
  await expect(upcoming(page)).toHaveCount(0);
  await expect(page.getByText("No reports yet for this grant.")).toBeVisible();
});
