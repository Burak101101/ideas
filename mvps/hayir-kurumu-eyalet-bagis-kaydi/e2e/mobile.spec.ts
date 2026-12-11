import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { confirmImport, open, register, uploadCsv } from "./helpers";

test.use({ viewport: { width: 375, height: 800 } });

test("no horizontal page scroll at phone width", async ({ page }) => {
  await open(page);
  await uploadCsv(page, readFileSync("public/example-donations.csv", "utf8"));
  await confirmImport(page);
  await register(page, "Connecticut", "2025-11-11");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
