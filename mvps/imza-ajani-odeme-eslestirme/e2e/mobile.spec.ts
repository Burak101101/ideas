import { expect, test } from "@playwright/test";
import { addJob, open } from "./helpers";

test.use({ viewport: { width: 375, height: 800 } });

test("no horizontal overflow on a phone, even with long names", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-10", company: "A".repeat(110), order: "X".repeat(55), fee: "150" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("all section tabs are visible on a phone without sideways scrolling", async ({ page }) => {
  await open(page);
  for (let i = 0; i < 3; i++) await addJob(page, { date: "2026-09-0" + (i + 1), company: "Slow Pay Co", order: String(i), fee: "150" });
  const vw = 375;
  for (const name of [/^Jobs/, /^Payments/, /^Overdue \(3\)/, /^Backup/]) {
    const tab = page.getByRole("tab", { name });
    await expect(tab).toBeVisible();
    const box = (await tab.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vw);
  }
});
