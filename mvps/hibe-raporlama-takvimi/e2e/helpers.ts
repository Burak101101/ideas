import { expect, type Page } from "@playwright/test";

export const TODAY = new Date("2026-11-30T12:00:00");

export async function open(page: Page) {
  await page.clock.setFixedTime(TODAY);
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Upcoming reports" })).toBeVisible();
}

export async function addGrant(
  page: Page,
  v: { funder: string; name?: string; amount?: string; start?: string; end?: string },
) {
  await page.getByRole("button", { name: "Add grant" }).click();
  const form = page.getByRole("form", { name: "Grant details" });
  await form.getByLabel("Funder").fill(v.funder);
  if (v.name) await form.getByLabel("Grant name (optional)").fill(v.name);
  await form.getByLabel("Award amount ($)").fill(v.amount ?? "25000");
  await form.getByLabel("Start date").fill(v.start ?? "2026-01-01");
  await form.getByLabel("End date").fill(v.end ?? "2026-12-31");
  await form.getByRole("button", { name: "Save grant" }).click();
  await expect(form).toBeHidden();
}

export async function selectGrant(page: Page, funder: string) {
  await page.getByRole("list", { name: "Grants" }).getByRole("button", { name: funder, exact: false }).first().click();
}

export async function addReport(page: Page, v: { kind?: "Narrative" | "Financial"; due: string; title?: string }) {
  const sec = page.getByRole("region", { name: "Reports for this grant" });
  await sec.getByLabel("Report type").selectOption({ label: v.kind ?? "Narrative" });
  await sec.getByLabel("Due date").fill(v.due);
  if (v.title) await sec.getByLabel("Label (optional)").fill(v.title);
  await sec.getByRole("button", { name: "Add report" }).click();
}

export const upcoming = (page: Page) => page.getByRole("list", { name: "Upcoming reports" }).getByRole("listitem");
