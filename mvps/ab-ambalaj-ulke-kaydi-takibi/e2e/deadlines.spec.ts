import { expect, test } from "@playwright/test";
import { open, selectCountries } from "./helpers";

test("choosing a monthly schedule lists future deadlines in date order", async ({ page }) => {
  await open(page);
  await selectCountries(page, ["Italy", "Germany"]);
  await page.getByLabel("Reporting schedule for Italy").selectOption("it-monthly");
  await expect(page.getByRole("article", { name: "Italy rules" }).getByTestId("frequency")).toHaveText("Monthly");
  const list = page.getByRole("list", { name: "Upcoming deadlines" });
  const dates = await list.locator("time").evaluateAll((els) => els.map((e) => e.getAttribute("datetime")!));
  expect(dates.length).toBeGreaterThanOrEqual(12);
  expect(dates.every((d) => d >= "2026-12-03")).toBe(true);
  expect([...dates].sort()).toEqual(dates);
  expect(dates[0]).toBe("2026-12-20");
  await expect(list.getByRole("listitem").first()).toContainText("Italy");
  await expect(list).toContainText("Germany");
  expect(dates).toContain("2027-05-15");
});

test("registration date drops periods that ended before it", async ({ page }) => {
  await open(page);
  await selectCountries(page, ["Italy"]);
  await page.getByLabel("Reporting schedule for Italy").selectOption("it-monthly");
  await page.getByLabel("Registered on (IT)").fill("2027-01-15");
  const first = page.getByRole("list", { name: "Upcoming deadlines" }).getByRole("listitem").first();
  await expect(first.locator("time")).toHaveAttribute("datetime", "2027-02-20");
  await expect(first).toContainText("period January 2027");
});
