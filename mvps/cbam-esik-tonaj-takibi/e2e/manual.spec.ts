import { test, expect } from "@playwright/test";
import { addRow } from "./helpers";

// Acceptance 2: manual 2523 cement row of 1000 kg survives reload and raises the total by 1 t.
test("manual row persists after reload and adds 1 t", async ({ page }) => {
  await page.goto("/declarations?year=2025");
  await addRow(page, { date: "2025-04-01", decl: "25AT01", cn: "7601", kg: "3000", broker: "Beta" });
  await expect(page.getByRole("status")).toHaveText("Row added.");
  await page.goto("/?year=2025");
  await expect(page.getByTestId("counted")).toHaveText("3 t");

  await page.goto("/declarations?year=2025");
  await addRow(page, { date: "2025-05-02", decl: "25AT02", cn: "2523", kg: "1000", broker: "Alpha" });
  await expect(page.getByRole("status")).toHaveText("Row added.");
  await page.reload();
  const cement = page.getByTestId("row").filter({ hasText: "25AT02" });
  await expect(cement).toContainText("1,000 kg");
  await expect(cement).toContainText("In scope · Cement");

  await page.goto("/?year=2025");
  await expect(page.getByTestId("counted")).toHaveText("4 t");
});

test("manual row validation keeps typed values", async ({ page }) => {
  await page.goto("/declarations?year=2025");
  await addRow(page, { date: "2025-06-01", decl: "BAD", cn: "73X", kg: "10", broker: "Zeta" });
  await expect(page.locator("main").getByRole("alert")).toContainText("CN code must be 4–10 digits");
  const f = page.getByRole("form", { name: "Add row" });
  await expect(f.getByLabel("Declaration no.")).toHaveValue("BAD");
  await expect(f.getByLabel("Broker")).toHaveValue("Zeta");
  await f.getByLabel("CN code").fill("7318");
  await f.getByLabel("Net mass (kg)").fill("-4");
  await f.getByRole("button", { name: "Add row" }).click();
  await expect(page.locator("main").getByRole("alert")).toContainText("Net mass must be a positive number");
});

test("deleting a row updates the total", async ({ page }) => {
  await page.goto("/declarations?year=2025");
  await addRow(page, { date: "2025-07-01", decl: "DEL1", cn: "7308", kg: "500" });
  await expect(page.getByRole("status")).toHaveText("Row added.");
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete row DEL1 7308" }).click();
  await expect(page.getByTestId("row").filter({ hasText: "DEL1" })).toHaveCount(0);
  await page.goto("/?year=2025");
  await expect(page.getByTestId("counted")).toHaveText("4 t");
});
