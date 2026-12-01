import { expect, type Page } from "@playwright/test";

export const TODAY = new Date("2026-11-30T12:00:00");

export async function open(page: Page) {
  await page.clock.setFixedTime(TODAY);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByRole("button", { name: "Add job" })).toBeEnabled();
}

export const tab = (page: Page, name: string) => page.getByRole("tab", { name, exact: false }).click();

export async function addJob(page: Page, v: { date: string; company: string; order?: string; fee: string }) {
  await tab(page, "Jobs");
  const form = page.getByRole("form", { name: "Job details" });
  await form.getByLabel("Signing date").fill(v.date);
  await form.getByLabel("Company").fill(v.company);
  await form.getByLabel("Order # (optional)").fill(v.order ?? "");
  await form.getByLabel("Fee ($)").fill(v.fee);
  await form.getByRole("button", { name: "Add job" }).click();
  await expect(form.getByLabel("Fee ($)")).toHaveValue("");
}

export const jobs = (page: Page) => page.getByRole("list", { name: "Jobs" }).getByRole("listitem");
export const jobRow = (page: Page, text: string) => jobs(page).filter({ hasText: text });

export async function importCsv(page: Page, csv: string) {
  await tab(page, "Payments");
  await page.getByLabel("Bank CSV file").setInputFiles({ name: "bank.csv", mimeType: "text/csv", buffer: Buffer.from(csv) });
}

export const payments = (page: Page) => page.getByRole("list", { name: "Incoming payments" }).getByRole("listitem");
export const payRow = (page: Page, text: string) => payments(page).filter({ hasText: text });

export async function openMatch(page: Page, text: string) {
  await payRow(page, text).getByRole("button", { name: "Match" }).click();
  return page.getByRole("region", { name: "Match payment" });
}
