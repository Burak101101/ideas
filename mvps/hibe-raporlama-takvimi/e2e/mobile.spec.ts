import { expect, test } from "@playwright/test";
import { addGrant, open } from "./helpers";

test.use({ viewport: { width: 390, height: 844 } });

test("no horizontal page scroll on a phone, even with a budget table", async ({ page }) => {
  await open(page);
  await addGrant(page, { funder: "Riverside Community Foundation" });
  const sec = page.getByRole("region", { name: "Budget vs. actual" });
  await sec.getByLabel("Budget line").fill("Program supplies");
  await sec.getByLabel("Planned ($)").fill("1000");
  await sec.getByRole("button", { name: "Add line" }).click();
  await expect(sec.getByRole("row", { name: /Program supplies/ })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
});
