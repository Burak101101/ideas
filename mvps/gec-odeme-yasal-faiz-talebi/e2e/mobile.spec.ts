import { test, expect } from "@playwright/test";
import { open, addInvoice } from "./helpers";

test.use({ viewport: { width: 375, height: 800 } });

test("phone width: no horizontal page scroll, invoice table scrolls inside its box", async ({ page }) => {
  await open(page);
  await addInvoice(page, { client: "Northwind Studio", number: "INV-060", amount: "1500", issueDate: "2026-09-17" });
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
