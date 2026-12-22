import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { count, panel, row, setRate, upload } from "./helpers";

// Invented data: the PMS export holds its own number and the agency's number in separate columns.
const INVOICE = [
  "Reservation number,Guest name,Arrival,Departure,Room nights,Commission %,Original amount,Final amount,Commission amount,Status",
  '501,Guest A,03/11/2026,05/11/2026,2,15,"2,000.00","2,000.00",300.00,OK',
  '502,Guest B,06/11/2026,09/11/2026,3,15,"3,000.00","2,000.00",300.00,OK',
  '503,Guest C,10/11/2026,12/11/2026,2,15,"1,600.00","1,600.00",240.00,OK',
].join("\n");
const pmsCsv = (idHeader: string) => [
  `Res #,Channel,${idHeader},Guest,Arrival,Departure,Nights,Room total,Status,No-show fee`,
  'R-101,OTA,501,Guest A,03/11/2026,05/11/2026,2,"2,000.00",Checked out,0',
  'R-102,OTA,502,Guest B,06/11/2026,08/11/2026,2,"2,000.00",Checked out,0',
  'R-103,OTA,503,Guest C,10/11/2026,12/11/2026,2,"1,600.00",Cancelled,0',
  'R-104,Direct,,Guest D,10/11/2026,12/11/2026,2,"1,600.00",Checked out,0',
].join("\n");

test("dispute CSV neutralises formulas that come from the files", async ({ page }) => {
  await page.goto("/");
  await setRate(page, "15");
  const link = '"=HYPERLINK(""http://example.invalid"",""x"")"';
  await upload(page, "invoice", "i.csv", `Reservation number,Amount,Commission\n${link},100,15\n+SUM(1+1),100,15\n`);
  await upload(page, "pms", "p.csv", `Reservation number,Room total,Status\n${link},100,Cancelled\n+SUM(1+1),100,Cancelled\n`);
  await page.getByLabel("Select all suspect lines").check();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  const lines = (await readFile((await dl.path())!, "utf8")).trim().split("\r\n");
  expect(lines.slice(1)).toEqual([`"'=HYPERLINK(""http://example.invalid"",""x"")",cancelled,0.00,15.00`, "'+SUM(1+1),cancelled,0.00,15.00"]);
});

for (const [order, header] of [["invoice first", "Channel booking no"], ["PMS first", "Source text"]] as const) {
  test(`the agency's number column is picked from the content (${order})`, async ({ page }) => {
    await page.goto("/");
    await setRate(page, "15");
    if (order === "PMS first") await upload(page, "pms", "p.csv", pmsCsv(header));
    await upload(page, "invoice", "i.csv", INVOICE);
    if (order === "invoice first") await upload(page, "pms", "p.csv", pmsCsv(header));
    await expect(panel(page, "pms").getByLabel("Reservation number")).toHaveValue(header);
    await expect(panel(page, "invoice").getByLabel("Commissionable amount")).toHaveValue("Final amount");
    await expect(count(page, "notInPms")).toHaveText("0");
    await expect(count(page, "suspect")).toHaveText("2");
    await expect(page.getByTestId("match-warning")).toHaveCount(0);
  });
}

test("a wrong number column is called out and fixed in one click; the user's choice is kept", async ({ page }) => {
  await page.goto("/");
  await upload(page, "invoice", "i.csv", INVOICE);
  await upload(page, "pms", "p.csv", pmsCsv("Channel booking no"));
  const id = panel(page, "pms").getByLabel("Reservation number");
  await id.selectOption("Res #");
  const warning = page.getByTestId("match-warning");
  await expect(warning).toContainText("None of the 3 reservation numbers");
  await page.reload();
  await upload(page, "invoice", "i.csv", INVOICE);
  await upload(page, "pms", "p.csv", pmsCsv("Channel booking no"));
  await expect(id).toHaveValue("Res #");
  await warning.getByRole("button", { name: /Channel booking no/ }).click();
  await expect(id).toHaveValue("Channel booking no");
  await expect(warning).toHaveCount(0);
});

test("files with nothing in common show a warning without a suggestion", async ({ page }) => {
  await page.goto("/");
  await upload(page, "invoice", "i.csv", INVOICE);
  await upload(page, "pms", "p.csv", "Reservation number,Room total,Status\nZ1,100,Out\n");
  await expect(page.getByTestId("match-warning")).toContainText("None of the 3");
  await expect(page.getByTestId("match-warning").getByRole("button")).toHaveCount(0);
});

test("select all leaves out suspect lines with nothing overpaid", async ({ page }) => {
  await page.goto("/");
  await setRate(page, "15");
  await upload(page, "invoice", "i.csv", INVOICE);
  await upload(page, "pms", "p.csv", pmsCsv("Channel booking no"));
  await expect(row(page, "502").locator("[data-col=result]")).toHaveText("Suspect — stay mismatch");
  await page.getByLabel("Select all suspect lines").check();
  await expect(page.getByTestId("selected-count")).toHaveText("1");
  await expect(page.getByTestId("zero-note")).toContainText("1 suspect line has no overpaid amount");
  await page.getByLabel("Select 502").check();
  await page.getByRole("button", { name: "Show text" }).click();
  await expect(page.getByLabel("Dispute text")).toHaveValue(/Reservation 503[\s\S]*Total requested: 240\.00[\s\S]*no credit amount[\s\S]*Reservation 502/);
});

for (const width of [375, 1100]) {
  test(`status names are visible next to their meaning at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await upload(page, "pms", "p.csv", pmsCsv("Channel booking no"));
    const name = page.getByTestId("status-values").getByTitle("Checked out");
    expect((await name.boundingBox())!.width).toBeGreaterThan(70);
  });
}
