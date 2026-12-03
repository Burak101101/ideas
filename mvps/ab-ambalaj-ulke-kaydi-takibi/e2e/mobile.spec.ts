import { expect, test } from "@playwright/test";
import { open, selectCountries, setupAcceptance } from "./helpers";

test.use({ viewport: { width: 375, height: 800 } });

test("no horizontal page scroll on a phone", async ({ page }) => {
  await open(page);
  await selectCountries(page, ["Germany", "France", "Spain", "Italy"]);
  await setupAcceptance(page);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
