import { test, expect } from "@playwright/test";
import { ensureMachine, createQuote } from "./helpers";

test.use({ viewport: { width: 390, height: 800 } });

test("main pages have no horizontal page scroll on a phone", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  const url = await createQuote(page, { customer: "Mobile Co", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.25" }] });
  for (const path of ["/", "/rates", "/quotes/new", "/report", new URL(url).pathname, new URL(url).pathname + "/print"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});
