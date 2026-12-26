import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { newLease, newStatement, outcome } from "./helpers";

test("sample data: result, edited letter, print view and stale warning", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Try with sample data" }).click();
  await expect(page.getByTestId("statement-row")).toContainText("$4,910.00");
  await page.getByTestId("statement-row").getByRole("link").click();
  await page.getByRole("button", { name: "Create dispute letter" }).click();
  const letter = page.getByLabel("Letter text");
  await letter.fill(`${await letter.inputValue()}\nCertified mail`);
  await page.getByRole("button", { name: "Copy text" }).click();
  await expect(page.getByText("Copied.")).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain("Certified mail");
  await page.reload();
  await expect(letter).toHaveValue(/Certified mail$/);

  await page.emulateMedia({ media: "print" });
  await expect(page.getByTestId("print-letter")).toBeVisible();
  await expect(page.getByTestId("print-letter")).toContainText("Certified mail");
  await expect(page.getByRole("heading", { name: "Result" })).toBeHidden();
  await page.emulateMedia({ media: "screen" });

  await page.getByLabel("Your share as billed").fill("15,000");
  await expect(page.getByText("changed after you edited")).toBeVisible();
  await page.getByRole("button", { name: "Discard edits and rebuild" }).click();
  await expect(letter).toHaveValue(/Total in dispute: \$4,550\.00/);
});

test("next year: names are copied and last year's total feeds the cap", async ({ page }) => {
  await newLease(page, { cap: "5" });
  await newStatement(page, [["Cleaning", "50,000"], ["Property tax", "9,000"]], "5,900");
  await page.getByLabel("Year covered").fill("2023");
  await page.getByRole("link", { name: "Corner shop" }).click();
  await page.getByRole("button", { name: "Add a statement" }).click();
  await page.getByLabel("Year covered").fill("2024");
  await page.getByRole("button", { name: "Copy cost names from 2023" }).click();
  await page.getByLabel("Cost 1 building total").fill("56,000");
  await page.getByLabel("Cost 2 building total").fill("9,000");
  await page.getByLabel("Your share as billed").fill("6,500");
  await expect(page.getByLabel("Cost 2 controllable")).not.toBeChecked();
  await expect(outcome(page)).toContainText("Possible overcharge$350.00");
});

test("pasted rows are added and the total row is reported as skipped", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [], "3,200");
  await page.getByRole("button", { name: "Paste several" }).click();
  await page.getByLabel("One cost per line").fill("Landscaping\t18,000\t1,800\nSecurity  14,000\nTotal  32,000");
  await page.getByRole("button", { name: "Add these costs" }).click();
  await expect(page.getByTestId("line")).toHaveCount(2);
  await expect(page.getByText("Added 2 line(s). Skipped: “Total 32,000”.")).toBeVisible();
  await expect(outcome(page)).toContainText("Possible overcharge$0.00");
});

test("an unreadable amount blocks the result and the letter", async ({ page }) => {
  await newLease(page);
  await newStatement(page, [["Cleaning", "12.345,67"]], "1,000");
  await expect(outcome(page)).toContainText("not readable");
  await expect(outcome(page)).not.toContainText("Possible overcharge");
  await expect(page.getByRole("button", { name: "Create dispute letter" })).toHaveCount(0);
});

test("two tabs editing different fields keep both changes", async ({ page, context }) => {
  await newLease(page);
  await newStatement(page, [["Cleaning", "1,000"]], "100");
  const other = await context.newPage();
  await other.goto(page.url());
  await other.getByLabel("Monthly estimates").fill("40");
  await expect(page.getByLabel("Monthly estimates")).toHaveValue("40");
  await page.getByLabel("Your share as billed").fill("150");
  await expect(other.getByLabel("Your share as billed")).toHaveValue("150");
  await expect(other.getByLabel("Monthly estimates")).toHaveValue("40");
});

test("backup, delete, restore; a foreign file changes nothing", async ({ page }) => {
  await newLease(page);
  await page.getByRole("link", { name: "All leases" }).click();
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download backup" }).click()]);
  const buffer = readFileSync((await dl.path())!);
  await page.getByRole("link", { name: "Corner shop" }).click();
  await page.getByRole("button", { name: "Delete this lease" }).click();
  await page.getByRole("button", { name: "Yes, delete" }).click();
  await expect(page.getByRole("button", { name: "Add your lease" })).toBeVisible();
  await page.getByLabel("Backup file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from("[1]") });
  await expect(page.getByText("not a Commons Check backup")).toBeVisible();
  await page.getByLabel("Backup file").setInputFiles({ name: "b.json", mimeType: "application/json", buffer });
  await expect(page.getByRole("link", { name: "Corner shop" })).toBeVisible();
});

test("hostile and very long text stays text; no sideways scroll at 375px; no console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("dialog", (d) => { errors.push("dialog"); void d.dismiss(); });
  await page.setViewportSize({ width: 375, height: 800 });
  const evil = "<img src=x onerror=alert(1)>";
  await newLease(page, { exclusions: `${evil}\n${"y".repeat(400)}` });
  await page.getByLabel("Name for this lease").fill("x".repeat(300));
  await newStatement(page, [[evil, "50,000"], ["z".repeat(300), "20,000"]], "9,000");
  await page.getByRole("button", { name: "Create dispute letter" }).click();
  await expect(page.getByLabel("Letter text")).toHaveValue(/onerror/);
  const wide = () => page.evaluate(() => document.documentElement.scrollWidth);
  expect(await wide()).toBe(375);
  await page.getByRole("link", { name: "All leases" }).click();
  await expect(page.getByTestId("statement-row")).toBeVisible();
  expect(await wide()).toBe(375);
  await page.getByRole("link", { name: /^x+$/ }).click();
  await expect(page.getByLabel("Your floor area")).toBeVisible();
  expect(await wide()).toBe(375);
  expect(errors).toEqual([]);
});
