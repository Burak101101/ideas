import { expect, test } from "@playwright/test";
import { addJob, open } from "./helpers";

test.use({ viewport: { width: 375, height: 800 } });

test("no horizontal overflow on a phone, even with long names", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-10", company: "A".repeat(110), order: "X".repeat(55), fee: "150" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
