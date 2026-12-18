import { expect, type Page } from "@playwright/test";

export const TODAY = new Date("2026-12-18T12:00:00");

export async function open(page: Page, path = "/") {
  await page.clock.setFixedTime(TODAY);
  await page.goto(path);
}

export async function createClaim(page: Page, v: { name: string; lossDate: string; window?: string; start?: string; customDays?: string }) {
  await open(page);
  await page.getByLabel("Claim name").fill(v.name);
  await page.getByLabel("Date of loss").fill(v.lossDate);
  await page.getByLabel("Time limit to claim depreciation").selectOption(v.window ?? "180");
  if (v.customDays) await page.getByLabel("Days", { exact: true }).fill(v.customDays);
  await page.getByLabel("Clock starts from").selectOption(v.start ?? "lastAcv");
  await page.getByRole("button", { name: "Create claim" }).click();
  await expect(page.getByRole("heading", { level: 1, name: v.name })).toBeVisible();
}

export async function addItem(page: Page, name: string, rcv: string, dep: string, category = "structure") {
  await page.getByLabel("Item", { exact: true }).fill(name);
  await page.getByLabel("Type", { exact: true }).selectOption(category);
  await page.getByLabel("RCV ($)").fill(rcv);
  await page.getByLabel("Depreciation ($)").fill(dep);
  await page.getByRole("button", { name: "Add item" }).click();
  await expect(itemRow(page, name)).toBeVisible();
}

export async function addPayment(page: Page, date: string, amount: string, items: string[] = []) {
  const form = page.getByRole("form", { name: "Payment form" });
  await form.getByLabel("Payment date").fill(date);
  await form.getByLabel("Amount ($)").fill(amount);
  for (const i of items) await form.getByLabel(i, { exact: true }).check();
  await form.getByRole("button", { name: "Add payment" }).click();
  await expect(form.getByRole("alert")).toHaveCount(0);
}

export async function addReceipt(page: Page, date: string, amount: string, description: string, items: string[]) {
  const form = page.getByRole("form", { name: "Receipt form" });
  await form.getByLabel("Receipt date").fill(date);
  await form.getByLabel("Amount spent ($)").fill(amount);
  await form.getByLabel("Description").fill(description);
  for (const i of items) await form.getByLabel(i, { exact: true }).check();
  await form.getByRole("button", { name: "Add receipt" }).click();
  await expect(form.getByRole("alert")).toHaveCount(0);
}

export const itemRow = (page: Page, name: string) => page.locator(`[data-testid=item-row][data-item="${name}"]`);
export const col = (page: Page, name: string, c: string) => itemRow(page, name).locator(`[data-col=${c}]`);
export const claimRow = (page: Page, name: string) => page.locator(`[data-testid=claim-row][data-claim="${name}"]`);
