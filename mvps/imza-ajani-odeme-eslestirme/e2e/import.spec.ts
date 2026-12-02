import { expect, test } from "@playwright/test";
import { importCsv, open, payments } from "./helpers";

const CSV = "Posting Date,Description,Amount\n11/24/2026,ACH DEPOSIT HARBOR CLOSINGS,150.00\n11/25/2026,FUEL STOP 221,-42.17\n11/26/2026,ZELLE FROM BLUE KEY ESCROW,250.00\n";

test("3-row CSV with one negative → only two incoming payments", async ({ page }) => {
  await open(page);
  await importCsv(page, CSV);
  const sec = page.getByRole("region", { name: "Import bank CSV" });
  await expect(sec.getByLabel("Date column")).toHaveValue("0");
  await sec.getByLabel("Description column").selectOption({ label: "Description" });
  await sec.getByLabel("Amount column").selectOption({ label: "Amount" });
  await sec.getByRole("button", { name: "Import payments" }).click();
  await expect(page.getByRole("status")).toContainText("Imported 2 incoming payments");
  await expect(page.getByRole("status")).toContainText("1 outgoing");
  await expect(payments(page)).toHaveCount(2);
  await expect(payments(page).nth(0)).toContainText("HARBOR CLOSINGS");
  await expect(payments(page).nth(1)).toContainText("$250.00");
  await expect(page.getByText("FUEL STOP")).toHaveCount(0);

  // re-importing the same file adds nothing
  await importCsv(page, CSV);
  await sec.getByRole("button", { name: "Import payments" }).click();
  await expect(page.getByRole("status")).toContainText("2 already imported");
  await expect(payments(page)).toHaveCount(2);
});

test("separate credit column format", async ({ page }) => {
  await open(page);
  await importCsv(page, "Date;Memo;Debit;Credit\n2026-11-20;Deposit Ridge Title;;95.00\n2026-11-21;Card fee;5.00;\n");
  const sec = page.getByRole("region", { name: "Import bank CSV" });
  await expect(sec.getByLabel("Amount format")).toHaveValue("credit");
  await expect(sec.getByLabel("Amount column")).toHaveValue("3");
  await sec.getByRole("button", { name: "Import payments" }).click();
  await expect(payments(page)).toHaveCount(1);
  await expect(payments(page).first()).toContainText("$95.00");
});

test("two identical same-day deposits in one file are both imported; bad line number is the real one", async ({ page }) => {
  await open(page);
  const csv = "Posting Date,Description,Amount\n\n11/29/2026,DEP SAME,75.00\n11/29/2026,DEP SAME,75.00\n\nnot a date,X,1\n";
  await importCsv(page, csv);
  const sec = page.getByRole("region", { name: "Import bank CSV" });
  await sec.getByRole("button", { name: "Import payments" }).click();
  const note = page.getByRole("alert").filter({ hasText: "Imported" }); // unreadable row → error notice
  await expect(note).toContainText("Imported 2 incoming payments");
  await expect(note).not.toContainText("already imported");
  await expect(note).toContainText("line 6");
  await expect(payments(page)).toHaveCount(2);

  // an overlapping statement with one extra copy adds just that one
  await importCsv(page, "Posting Date,Description,Amount\n11/29/2026,DEP SAME,75.00\n11/29/2026,DEP SAME,75.00\n11/29/2026,DEP SAME,75.00\n");
  await sec.getByRole("button", { name: "Import payments" }).click();
  await expect(page.getByRole("status")).toContainText("Imported 1 incoming payment.");
  await expect(page.getByRole("status")).toContainText("2 already imported");
  await expect(payments(page)).toHaveCount(3);
});
