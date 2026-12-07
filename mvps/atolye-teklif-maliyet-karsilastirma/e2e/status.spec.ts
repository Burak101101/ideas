import { test, expect } from "@playwright/test";
import { ensureMachine, ensureMaterial, createQuote } from "./helpers";

test("marking won updates the list status and the win rate; printable quote shows customer and items", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  await ensureMaterial(page, "Al 6061", "4", "kg");
  // one lost quote so the rate is a real ratio
  const lostUrl = await createQuote(page, { customer: "Lost Ltd", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.1" }] });
  await page.getByRole("button", { name: "Mark lost" }).click();
  await expect(page.getByTestId("status")).toHaveText("lost");

  const url = await createQuote(page, {
    customer: "Status Works",
    part: "BRK-200 bracket",
    ops: [{ machine: "CNC-1", setup: "1", cycle: "0.25", desc: "Op 10 mill" }],
    mats: [{ material: "Al 6061", perPart: "0.5" }],
  });
  const id = url.split("/").pop()!;
  const number = `Q-${id.padStart(4, "0")}`;

  await page.goto("/");
  const before = await page.getByTestId("win-rate").textContent();
  const row = page.getByRole("row").filter({ hasText: number });
  await expect(row).toContainText("draft");

  await page.goto(url);
  await page.getByRole("button", { name: "Mark sent" }).click();
  await expect(page.getByTestId("status")).toHaveText("sent");
  await page.getByRole("button", { name: "Mark won" }).click();
  await expect(page.getByTestId("status")).toHaveText("won");

  await page.goto("/");
  await expect(row).toContainText("won");
  const after = await page.getByTestId("win-rate").textContent();
  expect(after).not.toBe(before);
  expect(after).toMatch(/\d+%/);

  await page.goto(url);
  await page.getByRole("link", { name: "Printable quote" }).click();
  await expect(page.getByTestId("print-customer")).toHaveText("Status Works");
  await expect(page.getByRole("heading", { name: "Quotation" })).toBeVisible();
  await expect(page.getByText(number)).toBeVisible();
  await expect(page.getByTestId("print-items")).toContainText("Op 10 mill (CNC-1)");
  await expect(page.getByTestId("print-items")).toContainText("Al 6061");
  await expect(page.getByTestId("print-unit")).toHaveText("$25.80");
  await expect(page.getByTestId("print-total")).toHaveText("$2,580.00");
  // internal rates are not printed
  await expect(page.getByRole("article")).not.toContainText("$75.00");
  expect(lostUrl).not.toBe(url);
});

test("won quotes cannot be edited", async ({ page }) => {
  await ensureMachine(page, "CNC-1", "75");
  const url = await createQuote(page, { customer: "Locked Inc", ops: [{ machine: "CNC-1", setup: "1", cycle: "0.1" }] });
  await page.getByRole("button", { name: "Mark won" }).click();
  await expect(page.getByTestId("status")).toHaveText("won");
  await expect(page.getByRole("link", { name: "Edit" })).toHaveCount(0);
  await page.goto(url + "/edit");
  await expect(page).toHaveURL(url);
});
