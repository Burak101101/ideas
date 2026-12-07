import { test, expect } from "@playwright/test";
import { ensureMachine, ensureMaterial } from "./helpers";

test("machine and material survive a reload", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await ensureMaterial(page, "Al 6061", "4", "kg");
  await page.reload();
  await expect(page.getByLabel("Name of CNC-1", { exact: true })).toHaveValue("CNC-1");
  await expect(page.getByLabel("Rate of CNC-1")).toHaveValue("75");
  await expect(page.getByLabel("Name of Al 6061", { exact: true })).toHaveValue("Al 6061");
  await expect(page.getByLabel("Price of Al 6061")).toHaveValue("4");
  await expect(page.getByLabel("Unit of Al 6061")).toHaveValue("kg");
});

test("duplicate and invalid machines are rejected with a message and typed values kept", async ({ page }) => {
  await ensureMachine(page, "Saw-dup", "30");
  const form = page.getByRole("form", { name: "Add machine" });
  await form.getByLabel("Name", { exact: true }).fill("Saw-dup");
  await form.getByLabel(/Rate/).fill("40");
  await form.getByRole("button", { name: "Add machine" }).click();
  await expect(form.getByRole("alert")).toContainText("already exists");
  await expect(form.getByLabel("Name", { exact: true })).toHaveValue("Saw-dup");
  await form.getByLabel("Name", { exact: true }).fill("Saw-2");
  await form.getByLabel(/Rate/).fill("abc");
  await form.getByRole("button", { name: "Add machine" }).click();
  await expect(form.getByRole("alert")).toContainText("Hourly rate");
});

test("rate can be changed and an unused machine deleted", async ({ page }) => {
  await ensureMachine(page, "Temp-mill", "50");
  await page.getByLabel("Rate of Temp-mill").fill("62,50");
  await page.getByRole("form", { name: "Edit Temp-mill" }).getByRole("button", { name: "Save" }).click();
  await expect(page.getByRole("form", { name: "Edit Temp-mill" }).getByRole("status")).toContainText("Saved");
  await page.reload();
  await expect(page.getByLabel("Rate of Temp-mill")).toHaveValue("62.50");
  await page.getByRole("form", { name: "Delete Temp-mill" }).getByRole("button", { name: "Delete" }).click();
  await expect(page.getByLabel("Name of Temp-mill", { exact: true })).toHaveCount(0);
});
