import { test, expect } from "@playwright/test";
import { open, addInvoice, col, setAsOf } from "./helpers";

// Kabul 3 (see STATUS.md): the 2002 Rate of Interest Order fixes the reference rate for the whole debt
// (base rate on 30 Jun / 31 Dec before interest starts). A delay spanning a Bank Rate change
// (18 Dec 2025: 4.00% → 3.75%) therefore keeps one rate; the 6-month reference period decides it.
test("delay spanning a Bank Rate change uses the reference-date rate for the whole period", async ({ page }) => {
  await open(page);
  // due 2025-12-01 → interest starts 2025-12-02 → reference 30 Jun 2025 → 4.25% + 8% = 12.25%
  await addInvoice(page, { client: "Span Ltd", number: "SPAN-1", amount: "10000", issueDate: "2025-11-01" });
  // due 2026-01-01 → interest starts 2026-01-02 → reference 31 Dec 2025 → 3.75% + 8% = 11.75%
  await addInvoice(page, { client: "Span Ltd", number: "SPAN-2", amount: "10000", issueDate: "2025-12-02" });
  await setAsOf(page, "2026-01-30");
  await expect(col(page, "SPAN-1", "days")).toHaveText("60");
  await expect(col(page, "SPAN-1", "rate")).toHaveText("12.25%");
  await expect(col(page, "SPAN-1", "rate")).toHaveAttribute("title", /4\.25% on 2025-06-30/);
  // 10000 × 0.1225 × 60/365 = 201.369… → £201.37
  await expect(col(page, "SPAN-1", "interest")).toHaveText("£201.37");
  await expect(col(page, "SPAN-2", "rate")).toHaveText("11.75%");
  // 10000 × 0.1175 × 29/365 = 93.356… → £93.36
  await expect(col(page, "SPAN-2", "interest")).toHaveText("£93.36");
});
