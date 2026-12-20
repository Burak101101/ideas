import { expect, test } from "@playwright/test";
import { panel, upload } from "./helpers";

const INVOICE = "Ref,From,To,Gross,Cut\nX1,2026-11-01,2026-11-03,100,15\n";

test("column mapping is remembered for a file with the same headers", async ({ page }) => {
  await page.goto("/");
  await upload(page, "invoice", "statement.csv", INVOICE);
  const p = panel(page, "invoice");
  await expect(page.getByTestId("missing-invoice")).toContainText("Reservation number");
  await p.getByLabel("Reservation number").selectOption("Ref");
  await p.getByLabel("Check-in date").selectOption("From");
  await p.getByLabel("Check-out date").selectOption("To");
  await p.getByLabel("Commissionable amount").selectOption("Gross");
  await p.getByLabel("Commission charged").selectOption("Cut");
  await expect(page.getByTestId("missing-invoice")).toHaveCount(0);

  await page.reload();
  await upload(page, "invoice", "statement-december.csv", INVOICE.replace("X1", "X2"));
  await expect(p.getByLabel("Reservation number")).toHaveValue("Ref");
  await expect(p.getByLabel("Check-in date")).toHaveValue("From");
  await expect(p.getByLabel("Check-out date")).toHaveValue("To");
  await expect(p.getByLabel("Commissionable amount")).toHaveValue("Gross");
  await expect(p.getByLabel("Commission charged")).toHaveValue("Cut");
});

test("an empty file shows an error", async ({ page }) => {
  await page.goto("/");
  await panel(page, "pms").getByLabel("PMS CSV file").setInputFiles({ name: "empty.csv", mimeType: "text/csv", buffer: Buffer.from("a,b\n") });
  await expect(panel(page, "pms").getByRole("alert")).toContainText("no rows");
});
