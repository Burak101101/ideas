import { test, expect } from "@playwright/test";
import { ensureMachine, ensureMaterial, createQuote, markWonAndRecord } from "./helpers";

test("after two completed jobs the report shows the average difference per machine and losing jobs", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await ensureMachine(page, "Lathe-R", "60");
  await ensureMaterial(page, "Steel 1018", "2", "kg");
  // Lathe-R: quoted 26 h each; actual 32 and 39 → (71−52)/52 = +36.5%
  const a = await createQuote(page, { customer: "Report A", ops: [{ machine: "Lathe-R", setup: "1", cycle: "0.25" }, { machine: "CNC-1", setup: "1", cycle: "0.25" }], mats: [{ material: "Steel 1018", perPart: "1" }] });
  await markWonAndRecord(page, a, ["32", "32"], ["220"]);
  const b = await createQuote(page, { customer: "Report B", margin: "5", ops: [{ machine: "Lathe-R", setup: "1", cycle: "0.25" }] });
  await markWonAndRecord(page, b, ["39"]);

  await page.getByRole("link", { name: "Report" }).click();
  await expect(page.getByRole("heading", { name: "Quote vs actual" })).toBeVisible();
  const lathe = page.getByTestId("machine-Lathe-R");
  await expect(lathe).toContainText("+36.5%");
  await expect(lathe).toContainText("you under-quote time by 36.5% on average");
  await expect(page.getByTestId("machine-CNC-1")).toContainText(/[+−]\d+(\.\d)?%|0%/);
  // Report B: price 26h×60×1.05 = 1638; actual 39×60 = 2340 → loss
  const losing = page.getByRole("list", { name: "Losing jobs" });
  await expect(losing).toContainText("Report B");
  await expect(losing).toContainText("−$702.00");
  await expect(page.getByText(/Material: quoted \$200\.00, actual \$220\.00/)).toBeVisible();
});
