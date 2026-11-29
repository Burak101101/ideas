import { expect, test } from "@playwright/test";
import { addDeduction, fillBasics, open } from "./helpers";

async function saveTwo(page: import("@playwright/test").Page) {
  await open(page);
  await fillBasics(page, { tenant: "Ben Carter", deposit: "1500", moveOut: "2026-11-10", state: "California" });
  await addDeduction(page, "Carpet cleaning", "200");
  await addDeduction(page, "Broken blinds", "150", "damage");
  await page.getByRole("button", { name: "Save move-out" }).click();
  await page.getByRole("button", { name: "Start a new one" }).click();
  await fillBasics(page, { tenant: "Ana Ruiz", deposit: "900", moveOut: "2026-11-15", state: "Ohio" });
  await page.getByRole("button", { name: "Save move-out" }).click();
  await expect(page.getByTestId("record")).toHaveCount(2);
}

test("deleting asks first; cancelling keeps the move-out", async ({ page }) => {
  await saveTwo(page);
  const messages: string[] = [];
  page.once("dialog", (d) => {
    messages.push(d.message());
    void d.dismiss();
  });
  await page.getByRole("button", { name: "Delete Ben Carter" }).click();
  expect(messages[0]).toContain("Delete Ben Carter's move-out?");
  await expect(page.getByTestId("record")).toHaveCount(2);
  await page.reload();
  await expect(page.getByTestId("record")).toHaveCount(2);
});

test("a confirmed delete can be undone with every deduction intact", async ({ page }) => {
  await saveTwo(page);
  page.once("dialog", (d) => void d.accept());
  await page.getByRole("button", { name: "Delete Ben Carter" }).click();
  await expect(page.getByTestId("record")).toHaveCount(1);
  const notice = page.getByRole("status").filter({ hasText: "Deleted Ben Carter" });
  await expect(notice).toBeVisible();

  await notice.getByRole("button", { name: "Undo" }).click();
  await expect(notice).toHaveCount(0);
  await expect(page.getByTestId("record")).toHaveCount(2);
  await page.reload();
  await expect(page.getByTestId("record")).toHaveCount(2);
  await page.getByRole("button", { name: "Edit Ben Carter" }).click();
  await expect(page.getByText("Carpet cleaning")).toBeVisible();
  await expect(page.getByText("Broken blinds")).toBeVisible();
  await expect(page.getByTestId("refund")).toHaveText("$1,150.00");
});

test("undoing the delete of the move-out being edited brings back its unsaved edits", async ({ page }) => {
  await saveTwo(page);
  await page.getByRole("button", { name: "Edit Ben Carter" }).click();
  await page.getByLabel("Deposit amount ($)", { exact: true }).fill("1600");
  page.once("dialog", (d) => {
    expect(d.message()).toContain("unsaved changes");
    void d.accept();
  });
  await page.getByRole("button", { name: "Delete Ben Carter" }).click();
  await expect(page.getByRole("heading", { name: /New move-out/ })).toBeVisible();
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("heading", { name: /Edit move-out/ })).toBeVisible();
  await expect(page.getByLabel("Deposit amount ($)", { exact: true })).toHaveValue("1600");
  await expect(page.getByText("Unsaved changes")).toBeVisible();
});
