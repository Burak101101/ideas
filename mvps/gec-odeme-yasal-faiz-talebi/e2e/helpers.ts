import { expect, type Page } from "@playwright/test";

export const TODAY = new Date("2026-12-16T12:00:00");

export async function open(page: Page, at: Date = TODAY) {
  await page.clock.setFixedTime(at);
  await page.goto("/");
  await expect(page.getByLabel("Calculate as of")).not.toHaveValue("");
}

export async function addInvoice(
  page: Page,
  v: { client: string; number: string; amount: string; issueDate: string; terms?: string },
) {
  await page.getByLabel("Client", { exact: true }).fill(v.client);
  await page.getByLabel("Invoice number").fill(v.number);
  await page.getByLabel("Amount (£)").fill(v.amount);
  await page.getByLabel("Invoice date").fill(v.issueDate);
  await page.getByLabel("Payment terms (days)").fill(v.terms ?? "30");
  await page.getByRole("button", { name: "Add invoice" }).click();
  await expect(row(page, v.number)).toBeVisible();
}

export const row = (page: Page, number: string) => page.locator(`[data-testid=invoice-row][data-invoice="${number}"]`);
export const col = (page: Page, number: string, c: string) => row(page, number).locator(`[data-col=${c}]`);
export const clientRow = (page: Page, client: string) =>
  page.getByTestId("client-row").filter({ has: page.getByRole("cell", { name: client, exact: true }) });

export async function setAsOf(page: Page, date: string) {
  await page.getByLabel("Calculate as of").fill(date);
}
