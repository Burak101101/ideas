import { expect, type Page } from "@playwright/test";

export const THIS_YEAR = new Date().getFullYear();

export async function uploadCsv(page: Page, year: number, name: string, lines: string[]) {
  await page.goto(`/declarations?year=${year}`);
  await page.getByLabel("CSV file").setInputFiles({ name, mimeType: "text/csv", buffer: Buffer.from(lines.join("\n")) });
  await page.getByRole("button", { name: `Import into ${year}` }).click();
  await expect(page.getByRole("status")).toContainText("Imported");
}

export async function addRow(page: Page, o: { date: string; decl?: string; cn: string; kg: string; broker?: string }) {
  const f = page.getByRole("form", { name: "Add row" });
  await f.getByLabel("Date").fill(o.date);
  if (o.decl) await f.getByLabel("Declaration no.").fill(o.decl);
  await f.getByLabel("CN code").fill(o.cn);
  await f.getByLabel("Net mass (kg)").fill(o.kg);
  if (o.broker) await f.getByLabel("Broker").fill(o.broker);
  await f.getByRole("button", { name: "Add row" }).click();
}

export const HEADER = "date,declaration_no,cn_code,net_mass_kg,broker";
