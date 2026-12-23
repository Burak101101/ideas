import { expect, test } from "@playwright/test";
import { count, panel, row, setRate, upload } from "./helpers";

// Invented data.
const result = (page: import("@playwright/test").Page, id: string) => row(page, id).locator("[data-col=result]");

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await setRate(page, "15");
});

test("one invoice line per room is added up; a real duplicate and a credit are handled", async ({ page }) => {
  await upload(page, "invoice", "i.csv", "Reservation number,Amount,Commission\nT1,1000,150\nT1,1000,150\nD1,1000,150\nD1,1000,150\nC1,200,30\nC1,-200,-30\n");
  await upload(page, "pms", "p.csv", "Reservation number,Room total,Status\nT1,1000,Out\nT1,1000,Out\nD1,1000,Out\nC1,200,Cancelled\n");
  await expect(result(page, "T1")).toHaveText("Matched");
  await expect(row(page, "T1")).toContainText("2 invoice rows");
  await expect(result(page, "C1")).toHaveText("Matched");
  await expect(result(page, "D1")).toHaveText("Suspect — duplicate charge");
  await page.getByLabel("Select all suspect lines").check();
  await expect(page.getByTestId("overpaid-total")).toHaveText("150.00");
});

test("cancellations are found in a Windows-1254 file", async ({ page }) => {
  await upload(page, "invoice", "i.csv", "Reservation number,Amount,Commission\nT1,1000,150\nT2,1000,150\n");
  const csv = "Rezervasyon No,Oda Tutar\xFD,Durum,Giri\xFE,\xC7\xFDk\xFD\xFE,A\xE7\xFDklama \xDD\xDE\xD0\xDC\xD6\nT1,1000,\xDDptal\nT2,1000,Kald\xFD\n";
  await panel(page, "pms").getByLabel("PMS CSV file").setInputFiles({ name: "p.csv", mimeType: "text/csv", buffer: Buffer.from(csv, "latin1") });
  await expect(result(page, "T1")).toHaveText("Suspect — cancelled");
  await expect(result(page, "T2")).toHaveText("Matched");
  await expect(page.getByTestId("status-values")).toContainText("İptal");
  await expect(page.getByTestId("notes-pms")).toContainText("not saved as UTF-8");
});

test("1.500 is read as fifteen hundred and the page says so", async ({ page }) => {
  await upload(page, "invoice", "i.csv", "Reservation number;Amount;Commission\nT1;1.500;225\n");
  await upload(page, "pms", "p.csv", "Reservation number;Amount;Status\nT1;1.500,00;Out\n");
  await expect(result(page, "T1")).toHaveText("Matched");
  await expect(page.getByTestId("notes-invoice")).toContainText("“1.500” is read as 1500");
  await expect(page.getByTestId("notes-pms")).not.toContainText("is read as");
});

test("month-name dates are compared; unreadable ones are reported", async ({ page }) => {
  await upload(page, "invoice", "i.csv", "Reservation number,Check-in,Check-out,Amount,Commission\nT1,1 Nov 2026,4 Nov 2026,300,45\nT2,soon,later,300,45\n");
  await upload(page, "pms", "p.csv", "Reservation number,Check-in,Check-out,Amount,Status\nT1,1 Nov 2026,3 Nov 2026,300,Out\nT2,1 Nov 2026,3 Nov 2026,300,Out\n");
  await expect(result(page, "T1")).toHaveText("Suspect — stay mismatch");
  await expect(page.getByTestId("notes-invoice")).toContainText("Nights could not be read for 1 row");
});

test("title lines, a total row and repeated column names", async ({ page }) => {
  await upload(page, "invoice", "i.csv", "Commission invoice INV-1\nPeriod,2026-11\nReservation number,Amount,Amount,Commission\nT1,900,1000,150\nTotal,900,1000,150\n");
  await upload(page, "pms", "p.csv", "Reservation number,Room total,Status\nT1,1000,Out\n");
  const inv = panel(page, "invoice");
  await expect(count(page, "notInPms")).toHaveText("0");
  await expect(inv.getByLabel("Header row")).toHaveValue("2");
  await expect(page.getByTestId("notes-invoice")).toContainText("1 row without a reservation number");
  await expect(page.getByTestId("notes-invoice")).toContainText("“Amount” appears more than once");
  await inv.getByLabel("Commissionable amount").selectOption("Amount (2)");
  await expect(row(page, "T1")).toContainText("1000.00 / 1000.00");
});

test("the header row can be chosen by hand and is found again next time", async ({ page }) => {
  const csv = "Statement November\nRef,Gross,Cut\nT1,100,15\n";
  await upload(page, "invoice", "i.csv", csv);
  const inv = panel(page, "invoice");
  await inv.getByLabel("Header row").selectOption("1");
  await inv.getByLabel("Reservation number").selectOption("Ref");
  await inv.getByLabel("Commissionable amount").selectOption("Gross");
  await inv.getByLabel("Commission charged").selectOption("Cut");
  await page.reload();
  await upload(page, "invoice", "december.csv", csv);
  await expect(inv.getByLabel("Header row")).toHaveValue("1");
  await expect(inv.getByLabel("Commission charged")).toHaveValue("Cut");
});
