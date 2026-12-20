import { expect, type Page } from "@playwright/test";

export const panel = (page: Page, role: "invoice" | "pms") =>
  page.getByRole("region", { name: role === "invoice" ? "Commission invoice" : "Reservation export (PMS)" });

export async function upload(page: Page, role: "invoice" | "pms", name: string, csv: string) {
  await panel(page, role).getByLabel(role === "invoice" ? "Invoice CSV file" : "PMS CSV file")
    .setInputFiles({ name, mimeType: "text/csv", buffer: Buffer.from(csv) });
  await expect(page.getByTestId(`loaded-${role}`)).toContainText(name);
}

export const row = (page: Page, id: string) => page.locator(`[data-testid=result-row][data-id="${id}"]`);
export const count = (page: Page, c: string) => page.getByTestId(`count-${c}`).locator("[data-value]");

export async function setRate(page: Page, rate: string) {
  await page.getByLabel("Contract commission rate (%)").fill(rate);
}
