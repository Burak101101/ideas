import { expect, test } from "@playwright/test";
import { addProduct, open, rowValues, setupAcceptance, table, uploadOrders } from "./helpers";

test("two products + 3-row CSV give the expected country × material table", async ({ page }) => {
  await open(page);
  await setupAcceptance(page);
  expect(await rowValues(page, "Germany")).toEqual(["240", "20", "300", "0", "560"]);
  expect(await rowValues(page, "France")).toEqual(["0", "0", "300", "0", "300"]);
});

test("bad rows are reported with line numbers, good rows are kept", async ({ page }) => {
  await open(page);
  await addProduct(page, { name: "Mug", sku: "MUG-1", paper: "50" });
  await uploadOrders(page, "Order;Ship country;Item;Qty\n1;Germany;mug-1;3\n2;Narnia;MUG-1;1\n3;IT;Teapot;1\n");
  await expect(page.getByRole("status")).toContainText("Imported 1 order rows");
  const skipped = page.getByRole("list", { name: "Skipped rows" });
  await expect(skipped).toContainText("Line 3: Unknown country");
  await expect(skipped).toContainText('Line 4: Unknown product "Teapot"');
  expect(await rowValues(page, "Germany")).toEqual(["150", "0", "0", "0", "150"]);
});

test("a CSV without a country column is rejected and the table is unchanged", async ({ page }) => {
  await open(page);
  await setupAcceptance(page);
  await uploadOrders(page, "sku,qty\nA,1\n", "wrong.csv");
  await expect(page.getByRole("status")).toContainText("Could not find a country column");
  expect(await rowValues(page, "Germany")).toEqual(["240", "20", "300", "0", "560"]);
});

test("editing a product's packaging updates the table", async ({ page }) => {
  await open(page);
  await setupAcceptance(page);
  await page.getByRole("button", { name: "Edit Product A" }).click();
  await page.getByLabel("Paper/cardboard (g)").fill("100");
  await page.getByRole("button", { name: "Save product" }).click();
  expect(await rowValues(page, "Germany")).toEqual(["200", "20", "300", "0", "520"]);
  await expect(table(page).getByRole("row").filter({ hasText: "not in your list" }).first()).toBeVisible();
});

test("product form validates input", async ({ page }) => {
  await open(page);
  const form = page.getByRole("form", { name: "Product details" });
  await form.getByLabel("Product name").fill("Empty");
  await form.getByRole("button", { name: "Add product" }).click();
  await expect(form.getByRole("alert")).toContainText("at least one material");
  await form.getByLabel("Glass (g)").fill("-5");
  await form.getByRole("button", { name: "Add product" }).click();
  await expect(form.getByRole("alert")).toContainText("Glass must be a weight");
});
