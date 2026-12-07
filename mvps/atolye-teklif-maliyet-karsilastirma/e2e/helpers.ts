import { expect, type Page } from "@playwright/test";

export async function ensureMachine(page: Page, name: string, rate: string) {
  await page.goto("/rates");
  if (await page.getByLabel(`Name of ${name}`, { exact: true }).count()) return;
  const form = page.getByRole("form", { name: "Add machine" });
  await form.getByLabel("Name", { exact: true }).fill(name);
  await form.getByLabel(/Rate/).fill(rate);
  await form.getByRole("button", { name: "Add machine" }).click();
  await expect(page.getByLabel(`Name of ${name}`, { exact: true })).toBeVisible();
}

export async function ensureMaterial(page: Page, name: string, price: string, unit = "kg") {
  await page.goto("/rates");
  if (await page.getByLabel(`Name of ${name}`, { exact: true }).count()) return;
  const form = page.getByRole("form", { name: "Add material" });
  await form.getByLabel("Name", { exact: true }).fill(name);
  await form.getByLabel("Unit", { exact: true }).fill(unit);
  await form.getByLabel(/Price/).fill(price);
  await form.getByRole("button", { name: "Add material" }).click();
  await expect(page.getByLabel(`Name of ${name}`, { exact: true })).toBeVisible();
}

type QuoteOpts = {
  customer: string;
  part?: string;
  quantity?: string;
  margin?: string;
  ops: { machine: string; setup: string; cycle: string; desc?: string }[];
  mats?: { material: string; perPart: string }[];
};

/** Creates a quote through the UI and returns its detail-page URL. */
export async function createQuote(page: Page, o: QuoteOpts): Promise<string> {
  await page.goto("/quotes/new");
  await page.getByLabel("Customer", { exact: true }).fill(o.customer);
  if (o.part) await page.getByLabel("Part / drawing no.").fill(o.part);
  await page.getByLabel("Quantity (parts)").fill(o.quantity ?? "100");
  await page.getByLabel(/Margin/).fill(o.margin ?? "20");
  // start from a clean slate of lines
  while (await page.getByRole("button", { name: "Remove" }).count()) await page.getByRole("button", { name: "Remove" }).first().click();
  for (const [i, op] of o.ops.entries()) {
    await page.getByRole("button", { name: "+ Add operation" }).click();
    await selectByPrefix(page, `Machine ${i + 1}`, op.machine);
    if (op.desc) await page.getByLabel(`Operation ${i + 1}`, { exact: true }).fill(op.desc);
    await page.getByLabel(`Setup hours ${i + 1}`).fill(op.setup);
    await page.getByLabel(`Hours per part ${i + 1}`).fill(op.cycle);
  }
  for (const [i, m] of (o.mats ?? []).entries()) {
    await page.getByRole("button", { name: "+ Add material" }).click();
    await selectByPrefix(page, `Material ${i + 1}`, m.material);
    await page.getByLabel(`Amount per part ${i + 1}`).fill(m.perPart);
  }
  await page.getByRole("button", { name: "Save quote" }).click();
  await page.waitForURL(/\/quotes\/\d+$/);
  return page.url();
}

export async function markWonAndRecord(page: Page, url: string, actualHours: string[], materialCosts: string[] = []) {
  await page.goto(url);
  await page.getByRole("button", { name: "Mark won" }).click();
  await expect(page.getByTestId("status")).toHaveText("won");
  for (const [i, h] of actualHours.entries()) await page.getByLabel(`Actual hours ${i + 1}`).fill(h);
  for (const [i, c] of materialCosts.entries()) await page.getByLabel(`Actual material cost ${i + 1}`).fill(c);
  await page.getByRole("button", { name: "Save actuals" }).click();
  await expect(page.getByRole("status")).toContainText(/saved/i);
}

async function selectByPrefix(page: Page, label: string, name: string) {
  const sel = page.getByLabel(label, { exact: true });
  const options = await sel.locator("option").allTextContents();
  const idx = options.findIndex((t) => t.startsWith(`${name} (`));
  if (idx < 0) throw new Error(`No option ${name} in ${label}`);
  await sel.selectOption({ index: idx });
}
