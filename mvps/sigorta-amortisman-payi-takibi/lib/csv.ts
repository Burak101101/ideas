import { summarize, totals, type Claim } from "./claim";
import { plainMoney } from "./money";

/** Quote a CSV cell and neutralise spreadsheet formulas (=, +, -, @, tab, CR). */
export function cell(v: string) {
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v;
  return /[",\n\r']/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export const CSV_HEADER = [
  "Item", "Category", "Replacement cost (RCV)", "Depreciation withheld", "ACV paid",
  "Spent on repair/replacement", "Depreciation claimed", "Receipts",
];

export function claimCsv(c: Claim): string {
  const rows = summarize(c).map((r) => [
    r.item.name,
    r.item.category,
    plainMoney(r.item.rcvCents),
    plainMoney(r.item.depCents),
    plainMoney(r.paidCents),
    plainMoney(r.spentCents),
    plainMoney(r.recoverableCents),
    r.receipts.map((x) => `${x.date} ${x.description} ${plainMoney(x.amountCents)}`).join("; "),
  ]);
  const t = totals(c);
  rows.push(["TOTAL", "", plainMoney(t.rcvCents), plainMoney(t.depCents), plainMoney(t.paidCents - t.unallocatedPaidCents),
    plainMoney(t.spentCents), plainMoney(t.recoverableCents), ""]);
  return [CSV_HEADER, ...rows].map((r) => r.map(cell).join(",")).join("\r\n") + "\r\n";
}

export function csvFileName(c: Claim) {
  const base = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "claim";
  return `depreciation-claim-${base}.csv`;
}
