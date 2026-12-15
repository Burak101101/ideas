import { expect, test } from "@playwright/test";
import { addCert, addDays, addDevice, TODAY } from "./helpers";

test.use({ viewport: { width: 375, height: 800 } });

for (const path of ["/", "/certificates", "/calendar", "/report"]) {
  test(`no horizontal page scroll at 375px: ${path}`, async ({ page }) => {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("long client and device names do not overflow at 375px (review Y1)", async ({ page }) => {
  const cn = `wrap-${Date.now().toString(36)}.test`;
  await addCert(page, { cn, expires: addDays(TODAY, 20) });
  await addDevice(page, { client: "X".repeat(100), name: "Y".repeat(100) });
  for (const path of [page.url(), "/"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});
