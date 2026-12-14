import { expect, test } from "@playwright/test";
import { addCert, addDevice, uniq } from "./helpers";

test("cert expiring 2027-02-01: later renewals use the 100-day rule, monthly workload per client, DCV label", async ({ page }) => {
  const cn = uniq("cal") + ".beta.test";
  const client = uniq("Client");
  await addCert(page, { cn, expires: "2027-02-01", dcv: "2026-04-01" });
  await addDevice(page, { client, name: "NAS" });
  await addDevice(page, { client, name: "Switch" });

  // DCV older than 200 days at the next renewal
  await expect(page.locator("h1 + p").getByText("Re-validation needed")).toBeVisible();

  const plan = page.getByRole("region", { name: "Projected renewals" });
  const rows = plan.locator("tbody tr");
  await expect(rows.nth(0)).toContainText("2027-01-02");
  await expect(rows.nth(0)).toContainText("200-day rule");
  await expect(rows.nth(0)).toContainText("2027-07-21");
  await expect(rows.nth(1)).toContainText("2027-06-21");
  await expect(rows.nth(1)).toContainText("100-day rule (from 2027-03-15)");
  await expect(rows.nth(1)).toContainText("2027-09-29");

  await page.goto("/calendar");
  const w = page.getByRole("table", { name: "Workload by client" });
  await expect(w.getByRole("columnheader", { name: client })).toBeVisible();
  await expect(w.locator('tr[data-month="2027-01"]').locator(`td[data-client="${client}"]`)).toHaveText("2");
  await expect(w.locator('tr[data-month="2027-06"]').locator(`td[data-client="${client}"]`)).toHaveText("2");
  await expect(w.locator('tr[data-month="2027-02"]').locator(`td[data-client="${client}"]`)).toHaveText("0");
  const all = page.getByRole("region", { name: "All renewals" });
  await expect(all.getByRole("row").filter({ hasText: cn }).first()).toContainText("Re-validation needed");
});

test("recent DCV is reusable and has no label", async ({ page }) => {
  const cn = uniq("fresh") + ".beta.test";
  await addCert(page, { cn, expires: "2027-02-01", dcv: "2026-12-01" });
  await expect(page.locator("h1 + p")).toContainText("reusable at next renewal: 32 of 200 days");
  await expect(page.locator("h1 + p").getByText("Re-validation needed")).toHaveCount(0);
});
