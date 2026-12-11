import { expect, type Page } from "@playwright/test";

export const TODAY = new Date("2026-12-11T10:00:00");

export async function open(page: Page) {
  await page.clock.setFixedTime(TODAY);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByLabel("Donations CSV file")).toBeVisible();
}

export async function uploadCsv(page: Page, csv: string, name = "donations.csv") {
  await page.getByLabel("Donations CSV file").setInputFiles({ name, mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.getByRole("form", { name: "Column mapping" })).toBeVisible();
}

export async function confirmImport(page: Page) {
  await page.getByRole("button", { name: "Import donations" }).click();
}

export const statesTable = (page: Page) => page.getByRole("table", { name: "Donations by state" });

/** Cells of a state row as text: [donations, count, status, limit, registered] */
export async function stateRow(page: Page, name: string) {
  const row = statesTable(page).getByRole("row").filter({ has: page.getByRole("rowheader", { name: new RegExp(`^${name}`) }) });
  return row.getByRole("cell").allInnerTexts();
}

export async function register(page: Page, name: string, lastFiled: string) {
  await page.getByRole("checkbox", { name: `Registered in ${name}` }).check();
  await page.getByRole("listitem", { name, exact: true }).getByLabel("Last registration or renewal filed").fill(lastFiled);
}
