import { test, expect } from "@playwright/test";
import { ensureMachine, ensureMaterial, createQuote, markWonAndRecord } from "./helpers";

test.describe("K1 — a completed job keeps its actuals", () => {
  test("outcome and quote are locked once actuals are recorded; clearing them reopens the job", async ({ page }) => {
    await ensureMachine(page, "CNC-1", "75");
    await ensureMaterial(page, "Al 6061", "4");
    const url = await createQuote(page, { customer: "Locked Job Co", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.25" }], mats: [{ material: "Al 6061", perPart: "0.5" }] });
    const id = url.match(/quotes\/(\d+)$/)![1];
    await markWonAndRecord(page, url, ["32"], ["210"]);
    await page.reload();
    await expect(page.getByText("completed", { exact: true })).toBeVisible();

    // no way back to an editable state while real hours exist
    await expect(page.getByRole("button", { name: "Back to sent" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Mark lost" })).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Edit" })).toHaveCount(0);
    await expect(page.getByTestId("outcome-locked")).toBeVisible();
    await page.goto(`/quotes/${id}/edit`);
    await expect(page).toHaveURL(new RegExp(`/quotes/${id}$`));
    await expect(page.getByLabel("Actual hours 1")).toHaveValue("32");

    // the job is counted in the report with its real numbers
    await page.goto("/report");
    const row = page.getByRole("row").filter({ hasText: "Locked Job Co" });
    await expect(row).toBeVisible();

    // clearing actuals is explicit and confirmed, then the job reopens
    await page.goto(url);
    page.once("dialog", (d) => d.accept());
    await page.getByRole("button", { name: "Clear actuals" }).click();
    await expect(page.getByRole("button", { name: "Back to sent" })).toBeVisible();
    await expect(page.getByText("completed", { exact: true })).toHaveCount(0);
    await expect(page.getByLabel("Actual hours 1")).toHaveValue("");
    await page.goto("/report");
    await expect(page.getByRole("row").filter({ hasText: "Locked Job Co" })).toHaveCount(0);
  });

  test("dismissing the clear-actuals confirmation keeps the data", async ({ page }) => {
    await ensureMachine(page, "CNC-1", "75");
    const url = await createQuote(page, { customer: "Keep Data Co", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.25" }] });
    await markWonAndRecord(page, url, ["30"]);
    await page.reload();
    page.once("dialog", (d) => d.dismiss());
    await page.getByRole("button", { name: "Clear actuals" }).click();
    await page.reload();
    await expect(page.getByLabel("Actual hours 1")).toHaveValue("30");
    await expect(page.getByTestId("outcome-locked")).toBeVisible();
  });
});

test.describe("Ö1 — no $0 quotes", () => {
  test("an operation without time and a material without an amount are rejected, nothing is saved", async ({ page }) => {
    await ensureMachine(page, "CNC-1", "75");
    await ensureMaterial(page, "Al 6061", "4");
    await page.goto("/quotes/new");
    await page.getByLabel("Customer", { exact: true }).fill("Delta");
    await page.getByLabel("Quantity (parts)").fill("5");
    while (await page.getByRole("button", { name: "Remove" }).count()) await page.getByRole("button", { name: "Remove" }).first().click();
    await page.getByRole("button", { name: "+ Add operation" }).click();
    await page.getByLabel("Machine 1", { exact: true }).selectOption({ label: "CNC-1 ($75.00/h)" });
    await page.getByRole("button", { name: "+ Add material" }).click();
    await page.getByLabel("Material 1", { exact: true }).selectOption({ label: "Al 6061 ($4.00/kg)" });
    await page.getByRole("button", { name: "Save quote" }).click();
    const alert = page.locator("ul[role=alert]");
    await expect(alert).toContainText("Operation 1: enter setup hours or hours per part.");
    await expect(alert).toContainText("Material 1: enter the amount per part.");
    await expect(page).toHaveURL(/\/quotes\/new$/);
  });

  test("a quote that prices to $0 because every rate is 0 is rejected", async ({ page }) => {
    await ensureMachine(page, "Free Saw", "0");
    await page.goto("/quotes/new");
    await page.getByLabel("Customer", { exact: true }).fill("Zero Co");
    await page.getByLabel("Quantity (parts)").fill("5");
    while (await page.getByRole("button", { name: "Remove" }).count()) await page.getByRole("button", { name: "Remove" }).first().click();
    await page.getByRole("button", { name: "+ Add operation" }).click();
    await page.getByLabel("Machine 1", { exact: true }).selectOption({ label: "Free Saw ($0.00/h)" });
    await page.getByLabel("Setup hours 1").fill("1");
    await page.getByRole("button", { name: "Save quote" }).click();
    await expect(page.locator("ul[role=alert]")).toContainText("The quoted price is 0");
    await expect(page).toHaveURL(/\/quotes\/new$/);
  });
});

test("Y2 — customer address / contact appears on the printed quote", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await page.goto("/quotes/new");
  await page.getByLabel("Customer", { exact: true }).fill("Contact Co");
  await page.getByLabel(/Customer address/).fill("Attn: Purchasing\n12 Mill Road");
  await page.getByLabel("Quantity (parts)").fill("10");
  await page.getByLabel("Machine 1", { exact: true }).selectOption({ label: "CNC-1 ($75.00/h)" });
  await page.getByLabel("Setup hours 1").fill("1");
  while (await page.getByRole("button", { name: "Remove" }).count() > 1) await page.getByRole("button", { name: "Remove" }).last().click();
  await page.getByRole("button", { name: "Save quote" }).click();
  await page.waitForURL(/\/quotes\/\d+$/);
  await page.getByRole("link", { name: "Printable quote" }).click();
  await expect(page.getByTestId("print-customer-contact")).toHaveText("Attn: Purchasing\n12 Mill Road");
});

test("Y1 — on a phone the totals bar stays compact", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto("/quotes/new");
  await page.getByLabel("Quantity (parts)").fill("100");
  await expect(page.getByTestId("totals-compact")).toBeVisible();
  const box = await page.getByRole("region", { name: "Totals" }).boundingBox();
  expect(box!.height).toBeLessThan(140);
});
