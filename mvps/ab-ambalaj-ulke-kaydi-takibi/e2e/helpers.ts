import { expect, type Page } from "@playwright/test";

export const TODAY = new Date("2026-12-03T10:00:00");

export async function open(page: Page) {
  await page.clock.setFixedTime(TODAY);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add product" })).toBeVisible();
}

export async function selectCountries(page: Page, names: string[]) {
  for (const n of names) await page.getByRole("checkbox", { name: new RegExp(`^${n}`) }).check();
}

export async function addProduct(page: Page, v: { name: string; sku?: string; paper?: string; plastic?: string; glass?: string; metal?: string }) {
  const form = page.getByRole("form", { name: "Product details" });
  await form.getByLabel("Product name").fill(v.name);
  await form.getByLabel("SKU (optional)").fill(v.sku ?? "");
  await form.getByLabel("Paper/cardboard (g)").fill(v.paper ?? "");
  await form.getByLabel("Plastic (g)").fill(v.plastic ?? "");
  await form.getByLabel("Glass (g)").fill(v.glass ?? "");
  await form.getByLabel("Metal (g)").fill(v.metal ?? "");
  await form.getByRole("button", { name: "Add product" }).click();
  await expect(page.getByRole("list", { name: "Products" }).getByText(v.name, { exact: true })).toBeVisible();
}

export async function uploadOrders(page: Page, csv: string, name = "orders.csv") {
  await page.getByLabel("Orders CSV file").setInputFiles({ name, mimeType: "text/csv", buffer: Buffer.from(csv) });
}

export const table = (page: Page) => page.getByRole("table", { name: "Packaging weight by country and material" });

/** Cells of a country row, as text: [paper, plastic, glass, metal, total] */
export async function rowValues(page: Page, countryName: string) {
  const row = table(page).getByRole("row").filter({ has: page.getByRole("rowheader", { name: new RegExp(countryName) }) });
  return row.getByRole("cell").allInnerTexts();
}

export const ACCEPTANCE_CSV = "country,product,quantity\nDE,Product A,2\nFR,Product B,1\nDE,Product B,1\n";

export async function setupAcceptance(page: Page) {
  await addProduct(page, { name: "Product A", paper: "120", plastic: "10" });
  await addProduct(page, { name: "Product B", glass: "300" });
  await uploadOrders(page, ACCEPTANCE_CSV);
  await expect(page.getByRole("status")).toContainText("Imported 3 order rows");
}
