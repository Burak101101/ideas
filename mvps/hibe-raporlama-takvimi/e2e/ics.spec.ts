import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { addGrant, addReport, open } from "./helpers";

test(".ics download contains one VEVENT per report", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "Alpha Foundation" });
  await addReport(page, { due: "2026-12-07" });
  await addReport(page, { kind: "Financial", due: "2027-01-31" });
  await addGrant(page, { funder: "Beta Trust" });
  await addReport(page, { due: "2026-12-20" });

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download .ics" }).click()]);
  expect(dl.suggestedFilename()).toMatch(/\.ics$/);
  const text = await readFile((await dl.path())!, "utf8");
  expect(text.startsWith("BEGIN:VCALENDAR\r\n")).toBe(true);
  expect(text.trimEnd().endsWith("END:VCALENDAR")).toBe(true);
  expect(text.match(/BEGIN:VEVENT/g)).toHaveLength(3);
  expect(text.match(/END:VEVENT/g)).toHaveLength(3);
  for (const d of ["20261207", "20270131", "20261220"]) expect(text).toContain(`DTSTART;VALUE=DATE:${d}`);
  expect(text).toContain("Beta Trust");
});

test(".ics button is disabled without reports", async ({ page }) => {
  await open(page);
  await expect(page.getByRole("button", { name: "Download .ics" })).toBeDisabled();
});
