import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 375, height: 800 } });

for (const path of ["/", "/certificates", "/calendar", "/report"]) {
  test(`no horizontal page scroll at 375px: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
