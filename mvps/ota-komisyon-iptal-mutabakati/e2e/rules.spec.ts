import { expect, test } from "@playwright/test";
import { count, row, setRate, upload } from "./helpers";

const INVOICE = `Reservation,Check-in,Check-out,Amount,Commission
C1,2026-11-01,2026-11-03,200,30
N1,2026-11-02,2026-11-04,200,30
S1,2026-11-03,2026-11-06,300,45
R1,2026-11-04,2026-11-06,200,36
OK1,2026-11-05,2026-11-07,200,30
INV1,2026-11-06,2026-11-08,200,30
`;
const PMS = `Reservation,Check-in,Check-out,Amount,Status
C1,2026-11-01,2026-11-03,200,cancelled
N1,2026-11-02,2026-11-04,200,no-show
S1,2026-11-03,2026-11-05,300,checked out
R1,2026-11-04,2026-11-06,200,checked out
OK1,2026-11-05,2026-11-07,200,checked out
PMS1,2026-11-07,2026-11-09,200,checked out
`;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await setRate(page, "15");
  await upload(page, "invoice", "invoice.csv", INVOICE);
  await upload(page, "pms", "pms.csv", PMS);
});

const result = (page: import("@playwright/test").Page, id: string) => row(page, id).locator("[data-col=result]");

test("commission on cancelled and no-show bookings is suspect", async ({ page }) => {
  await expect(result(page, "C1")).toHaveText("Suspect — cancelled");
  await expect(result(page, "N1")).toHaveText("Suspect — no-show");
});

test("a shorter stay and a rate above contract are suspect", async ({ page }) => {
  await expect(result(page, "S1")).toHaveText("Suspect — stay mismatch");
  await expect(result(page, "R1")).toHaveText("Suspect — rate mismatch");
  await expect(row(page, "R1").locator("[data-col=expected]")).toHaveText("30.00");
  await expect(row(page, "R1").locator("[data-col=charged]")).toHaveText("36.00");
  await expect(result(page, "OK1")).toHaveText("Matched");
});

test("invoice-only and PMS-only reservations are listed", async ({ page }) => {
  await expect(result(page, "INV1")).toHaveText("Not in PMS");
  await expect(result(page, "PMS1")).toHaveText("Not on invoice");
  await expect(count(page, "suspect")).toHaveText("4");
});

test("rate check turns off when the contract rate is cleared", async ({ page }) => {
  await setRate(page, "");
  await expect(result(page, "R1")).toHaveText("Matched");
});
