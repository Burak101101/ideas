import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { addProduct, open, rowValues, table, uploadOrders } from "./helpers";

const SHOP_CSV = [
  "Name,Email,Financial Status,Currency,Subtotal,Discount Code,Discount Amount,Created at,Lineitem quantity,Lineitem name,Lineitem sku,Billing Name,Billing Country,Shipping Name,Shipping Country",
  "#1001,anna@example.com,paid,EUR,50,WELCOME10,5,2026-11-03 10:15:00 +0100,2,Product A,,Anna,AT,Anna,DE",
  "#1001,,,,,,,,1,Product B,,,,,",
  "#1002,bob@example.com,paid,EUR,30,,0,2025-10-20 09:00:00 +0100,1,Product B,,Bob,FR,Bob,FR",
].join("\n");

async function twoProducts(page: import("@playwright/test").Page) {
  await addProduct(page, { name: "Product A", paper: "120", plastic: "10" });
  await addProduct(page, { name: "Product B", glass: "300" });
}

test("a multi-column, line-item shop export is imported by delivery country", async ({ page }) => {
  await open(page);
  await twoProducts(page);
  await uploadOrders(page, SHOP_CSV, "shop-export.csv");
  await expect(page.getByRole("status")).toContainText("Imported 3 order rows");
  expect(await rowValues(page, "Germany")).toEqual(["240", "20", "300", "0", "560"]);
  expect(await rowValues(page, "France")).toEqual(["0", "0", "300", "0", "300"]);
  await expect(table(page).getByRole("rowheader", { name: /Austria/ })).toHaveCount(0);
  await expect(page.getByLabel("Delivery country")).toHaveValue("14");
  await expect(page.getByLabel("Delivery country").locator("option:checked")).toHaveText("Shipping Country");
  await expect(page.getByLabel("Product (name or SKU)").locator("option:checked")).toHaveText("Lineitem name");
  await expect(page.getByLabel("Quantity", { exact: true }).locator("option:checked")).toHaveText("Lineitem quantity");
});

test("the user can change a wrongly detected column and the table follows", async ({ page }) => {
  await open(page);
  await twoProducts(page);
  await uploadOrders(page, SHOP_CSV, "shop-export.csv");
  await page.getByLabel("Delivery country").selectOption({ label: "Billing Country" });
  expect(await rowValues(page, "Austria")).toEqual(["240", "20", "300", "0", "560"]);
  await expect(table(page).getByRole("rowheader", { name: /Germany/ })).toHaveCount(0);
});

test("when no country column is recognised the user picks it and the import succeeds", async ({ page }) => {
  await open(page);
  await twoProducts(page);
  await uploadOrders(page, "Ziel,Ding,Stk\nDE,Product A,2\nFR,Product B,1\n", "odd.csv");
  await expect(page.getByRole("status")).toContainText("Could not find a country or product column");
  await page.getByLabel("Delivery country").selectOption({ label: "Ziel" });
  await expect(page.getByRole("status")).toContainText("Could not find a product column");
  await page.getByLabel("Product (name or SKU)").selectOption({ label: "Ding" });
  await page.getByLabel("Quantity", { exact: true }).selectOption({ label: "Stk" });
  await expect(page.getByRole("status")).toContainText("Imported 2 order rows");
  expect(await rowValues(page, "Germany")).toEqual(["240", "20", "0", "0", "260"]);
});

test("non-EU and invalid country codes are not counted; EL is Greece", async ({ page }) => {
  await open(page);
  await twoProducts(page);
  await uploadOrders(page, "country,product\nUS,Product A\nXX,Product A\nEL,Product B\nUnited Kingdom,Product A\nDE,Product A\n");
  await expect(page.getByRole("status")).toContainText("Imported 2 order rows");
  await expect(page.getByRole("status")).toContainText("2 rows were shipped outside the EU and not counted");
  await expect(page.getByRole("list", { name: "Skipped rows" })).toContainText('Unknown country "XX"');
  expect(await rowValues(page, "Greece")).toEqual(["0", "0", "300", "0", "300"]);
  await expect(table(page).getByRole("rowheader", { name: /US/ })).toHaveCount(0);
  expect(await table(page).locator("tfoot td").allInnerTexts()).toEqual(["120", "10", "300", "0", "430"]);
});

test("orders with dates can be narrowed to a reporting period, and the choice survives reload", async ({ page }) => {
  await open(page);
  await twoProducts(page);
  await uploadOrders(page, SHOP_CSV, "shop-export.csv");
  await expect(page.getByTestId("order-dates")).toContainText("20 Oct 2025 – 3 Nov 2026");
  await page.getByLabel("Reporting period").selectOption({ label: "2026" });
  expect(await rowValues(page, "Germany")).toEqual(["240", "20", "300", "0", "560"]);
  await expect(table(page).getByRole("rowheader", { name: /France/ })).toHaveCount(0);
  await page.reload();
  await expect(page.getByLabel("Reporting period")).toHaveValue("2026");
  await page.getByLabel("Reporting period").selectOption({ label: "2025 Q4" });
  expect(await rowValues(page, "France")).toEqual(["0", "0", "300", "0", "300"]);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  expect(dl.suggestedFilename()).toBe("packaging-by-country-2025-Q4-2026-12-03.csv");
  const text = await readFile((await dl.path())!, "utf8");
  expect(text).toContain("FR,France,0,0,300,0,300,0,0,0.3,0,0.3");
  expect(text).not.toContain("DE,Germany");
});
