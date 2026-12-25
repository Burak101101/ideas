import { expect, test } from "@playwright/test";
import { count, panel, row, setRate, upload } from "./helpers";

// Invented data.
const result = (page: import("@playwright/test").Page, id: string) => row(page, id).locator("[data-col=result]");
const sample = "Try with sample data";

test("marks and status meanings made in two tabs are both kept (K1)", async ({ context }) => {
  const a = await context.newPage();
  const b = await context.newPage();
  for (const p of [a, b]) { await p.goto("/"); await p.getByRole("button", { name: sample }).click(); }
  await a.getByLabel("Dispute status of BK-1003").selectOption("disputed");
  await expect(b.getByLabel("Dispute status of BK-1003")).toHaveValue("disputed"); // shown without a reload
  await b.getByLabel("Dispute status of BK-1005").selectOption("disputed");
  await a.getByLabel("Meaning of status No-show").selectOption("cancelled");
  await expect(b.getByLabel("Meaning of status No-show")).toHaveValue("cancelled");
  await b.getByLabel("Meaning of status Cancelled").selectOption("noshow");
  await a.reload();
  await a.getByRole("button", { name: sample }).click();
  await expect(a.getByLabel("Dispute status of BK-1003")).toHaveValue("disputed");
  await expect(a.getByLabel("Dispute status of BK-1005")).toHaveValue("disputed");
  await expect(a.getByLabel("Meaning of status No-show")).toHaveValue("cancelled");
  await expect(a.getByLabel("Meaning of status Cancelled")).toHaveValue("noshow");
});

test.describe("one tab", () => {
  test.beforeEach(async ({ page }) => { await page.goto("/"); await setRate(page, "15"); });

  test("an invoice with minus commissions still shows what was overcharged (Ö1)", async ({ page }) => {
    await upload(page, "invoice", "i.csv", "Reservation number,Amount,Commission\nN1,1000,-150\nN2,1000,-150\nN3,1000,-180\n");
    await upload(page, "pms", "p.csv", "Reservation number,Room total,Status\nN1,1000,Cancelled\nN2,1000,No-show\nN3,1000,Out\n");
    await expect(result(page, "N1")).toHaveText("Suspect — cancelled");
    await expect(result(page, "N2")).toHaveText("Suspect — no-show");
    await expect(result(page, "N3")).toHaveText("Suspect — rate mismatch");
    await expect(page.getByTestId("notes-invoice")).toContainText("a minus is read as a charge");
    await page.getByLabel("Select all suspect lines").check();
    await expect(page.getByTestId("overpaid-total")).toHaveText("330.00");
  });

  test("US dates are read from the file's own evidence (Ö2)", async ({ page }) => {
    await upload(page, "invoice", "i.csv", "Reservation number,Check-in,Check-out,Amount,Commission\nU1,11/05/2026,11/08/2026,300,45\nU2,2026-11-05,2026-11-09,300,45\nU4,11/20/2026,11/22/2026,200,30\n");
    await upload(page, "pms", "p.csv", "Reservation number,Check-in,Check-out,Amount,Status\nU1,2026-11-05,2026-11-08,300,Out\nU2,11/05/2026,11/08/2026,300,Out\nU4,11/20/2026,11/22/2026,200,Out\n");
    await expect(result(page, "U1")).toHaveText("Matched");
    await expect(result(page, "U2")).toHaveText("Suspect — stay mismatch");
    await expect(row(page, "U2")).toContainText("4 / 3");
    await expect(panel(page, "invoice").getByLabel("Date order")).toHaveValue("mdy");
  });

  test("unclear dates are reported and the order can be chosen (Ö2)", async ({ page }) => {
    await upload(page, "invoice", "i.csv", "Reservation number,Check-in,Check-out,Amount,Commission\nU1,11/05/2026,11/08/2026,300,45\n");
    await upload(page, "pms", "p.csv", "Reservation number,Check-in,Check-out,Amount,Status\nU1,2026-11-05,2026-11-08,300,Out\n");
    await expect(page.getByTestId("notes-invoice")).toContainText("“11/05/2026” is read as 11 May 2026");
    await expect(panel(page, "pms").getByLabel("Date order")).toHaveCount(0);
    await panel(page, "invoice").getByLabel("Date order").selectOption("mdy");
    await expect(result(page, "U1")).toHaveText("Matched");
    await expect(page.getByTestId("notes-invoice")).toHaveCount(0);
  });

  test("marked lines leave the selection; marking and reset can be undone (Y1, Y2)", async ({ page }) => {
    await page.getByRole("button", { name: sample }).click();
    await page.getByLabel("Select BK-1003").check();
    await page.getByLabel("Select BK-1005").check();
    await page.getByLabel("Dispute status of BK-1005").selectOption("credited");
    await expect(page.getByTestId("selected-count")).toHaveText("1");
    await page.getByRole("button", { name: "Mark as disputed" }).click();
    await expect(page.getByTestId("selected-count")).toHaveText("0");
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page.getByTestId("selected-count")).toHaveText("1");
    await expect(page.getByLabel("Dispute status of BK-1003")).toHaveValue("open");
    await expect(page.getByLabel("Dispute status of BK-1005")).toHaveValue("credited");

    await page.getByRole("button", { name: "Mark as disputed" }).click();
    await page.getByRole("button", { name: "Reset marks for these files" }).click();
    await expect(page.getByLabel("Dispute status of BK-1005")).toHaveValue("open");
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(page.getByLabel("Dispute status of BK-1003")).toHaveValue("disputed");
    await expect(page.getByLabel("Dispute status of BK-1005")).toHaveValue("credited");
    await expect(page.getByRole("button", { name: "Undo" })).toHaveCount(0);
    await expect(count(page, "suspect")).toHaveText("5");
  });
});
