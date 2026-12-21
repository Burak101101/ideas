import { expect, test } from "@playwright/test";
import { count, panel, row, setRate, upload } from "./helpers";

// Invented data shaped like a small Turkish hotel's files: semicolons, BOM, CRLF, 1.234,56 amounts, DD.MM.YYYY dates.
const INVOICE = "\uFEFF" + [
  "Reservation number;Guest name;Arrival;Departure;Room nights;Commissionable amount;Commission;Status",
  "4012345681;Guest A;03.11.2026;05.11.2026;2;3.000,00;450,00;OK",
  "4012345682;Guest B;06.11.2026;08.11.2026;2;2.800,00;420,00;OK",
  "4012345683;Guest C;10.11.2026;13.11.2026;3;6.000,00;900,00;OK",
  "4012345684;Guest D;12.11.2026;14.11.2026;2;2.000,00;300,00;OK",
].join("\r\n") + "\r\n";

const PMS = "\uFEFF" + [
  "Kanal;Rezervasyon No;Misafir;Giriş;Çıkış;Oda Tutarı;Durum;Tahsil edilen ceza",
  "OTA;4012345681;Guest A;03.11.2026;05.11.2026;3.000,00;İptal;0",
  "OTA;4012345682;Guest B;06.11.2026;08.11.2026;2.800,00;Gelmedi;1.400,00",
  "OTA;4012345683;Guest C oda 1;10.11.2026;13.11.2026;3.000,00;Çıkış yaptı;0",
  "OTA;4012345683;Guest C oda 2;10.11.2026;13.11.2026;3.000,00;Çıkış yaptı;0",
  "OTA;4012345684;Guest D;12.11.2026;14.11.2026;2.000,00;Ödeme alınmadı;0",
].join("\r\n") + "\r\n";

test("realistic files: columns guessed, multi-room booking matched, Turkish no-show caught", async ({ page }) => {
  await page.goto("/");
  await setRate(page, "15");
  await upload(page, "invoice", "komisyon-kasim.csv", INVOICE);
  await upload(page, "pms", "rezervasyonlar-kasim.csv", PMS);

  const inv = panel(page, "invoice");
  await expect(inv.getByLabel("Reservation number")).toHaveValue("Reservation number");
  await expect(inv.getByLabel("Commissionable amount")).toHaveValue("Commissionable amount");
  await expect(inv.getByLabel("Commission charged")).toHaveValue("Commission");
  await expect(panel(page, "pms").getByLabel("Reservation number")).toHaveValue("Rezervasyon No");
  await expect(panel(page, "pms").getByLabel("Room revenue")).toHaveValue("Oda Tutarı");

  await expect(row(page, "4012345683")).toHaveAttribute("data-category", "matched");
  await expect(row(page, "4012345683").locator("[data-col=status]")).toContainText("2 PMS rows");
  await expect(row(page, "4012345682")).toHaveAttribute("data-category", "suspect");
  await expect(row(page, "4012345682").locator("[data-col=result]")).toContainText("no-show");
  await expect(row(page, "4012345682").locator("[data-col=overpaid]")).toHaveText("210.00");
  await expect(count(page, "suspect")).toHaveText("2");

  await page.getByLabel("Select all suspect lines").check();
  await expect(page.getByTestId("overpaid-total")).toHaveText("660.00");
});

test("status values can be re-labelled and the choice is remembered", async ({ page }) => {
  await page.goto("/");
  await setRate(page, "15");
  await upload(page, "invoice", "komisyon-kasim.csv", INVOICE);
  await upload(page, "pms", "rezervasyonlar-kasim.csv", PMS);
  const values = page.getByTestId("status-values");
  await expect(values).toContainText("Gelmedi");
  await expect(values.getByLabel("Meaning of status Gelmedi")).toHaveValue("noshow");
  await expect(values.getByLabel("Meaning of status Ödeme alınmadı")).toHaveValue("active");
  await expect(row(page, "4012345684")).toHaveAttribute("data-category", "matched");

  await values.getByLabel("Meaning of status Ödeme alınmadı").selectOption("cancelled");
  await expect(row(page, "4012345684")).toHaveAttribute("data-category", "suspect");
  await expect(count(page, "suspect")).toHaveText("3");

  await page.reload();
  await upload(page, "invoice", "komisyon-kasim.csv", INVOICE);
  await upload(page, "pms", "rezervasyonlar-kasim.csv", PMS);
  await expect(page.getByTestId("status-values").getByLabel("Meaning of status Ödeme alınmadı")).toHaveValue("cancelled");
  await expect(row(page, "4012345684")).toHaveAttribute("data-category", "suspect");
});

test("a column chosen for two fields is called out", async ({ page }) => {
  await page.goto("/");
  await upload(page, "invoice", "komisyon-kasim.csv", INVOICE);
  await panel(page, "invoice").getByLabel("Commissionable amount").selectOption("Commission");
  await expect(page.getByTestId("duplicate-invoice")).toContainText("“Commission” is chosen for both Commissionable amount and Commission charged");
});

test("a PDF invoice gets a clear message instead of a one-row table", async ({ page }) => {
  await page.goto("/");
  await panel(page, "invoice").getByLabel("Invoice CSV file")
    .setInputFiles({ name: "invoice.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.7\n%\xE2\xE3\n1 0 obj\n") });
  await expect(panel(page, "invoice").getByRole("alert")).toContainText("PDF");
  await expect(page.getByTestId("loaded-invoice")).toHaveCount(0);
});

test("dispute text names the invoice and the property", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await page.getByLabel("Invoice number or period").fill("Kasım 2026");
  await page.getByLabel("Property name").fill("Pension Sample");
  await page.getByLabel("Select BK-1003").check();
  await page.getByRole("button", { name: "Show text" }).click();
  await expect(page.getByLabel("Dispute text")).toHaveValue(/commission invoice Kasım 2026 against our reservation records for Pension Sample/);
});
