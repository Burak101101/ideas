import { type Page, expect } from "@playwright/test";

/** Local date `days` from today, as the date input expects it. */
export function day(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export async function newLease(page: Page, o: { cap?: string; exclusions?: string; days?: string } = {}) {
  await page.goto("/");
  await page.getByRole("button", { name: /Add (your|a) lease/ }).click();
  await page.getByLabel("Name for this lease").fill("Corner shop");
  await page.getByLabel("Your floor area").fill("2,000");
  await page.getByLabel("Building's leasable area").fill("20,000");
  await page.getByLabel("Yearly cap").fill(o.cap ?? "");
  await page.getByLabel("Costs your lease excludes").fill(o.exclusions ?? "");
  await page.getByLabel("Days to dispute").fill(o.days ?? "60");
  await expect(page.getByTestId("share")).toContainText("10.00%");
}

export async function newStatement(page: Page, rows: [string, string][], claimed: string) {
  await page.getByRole("button", { name: "Add a statement" }).click();
  await page.getByLabel("Your share as billed").fill(claimed);
  for (const [i, [name, amount]] of rows.entries()) {
    if (i) await page.getByRole("button", { name: "Add a cost" }).click();
    await page.getByLabel(`Cost ${i + 1} name`).fill(name);
    await page.getByLabel(`Cost ${i + 1} building total`).fill(amount);
  }
}

export const outcome = (page: Page) => page.getByTestId("outcome");
