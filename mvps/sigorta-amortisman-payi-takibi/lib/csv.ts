import { deadline, ID_FIELDS, summarize, totals, windowLabel, type Claim } from "./claim";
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
  const head = [
    ["Request for recoverable depreciation", ""],
    ["Claim", c.name],
    ...ID_FIELDS.map(([k, label]) => [label, c[k]]),
    ["Policy type", c.policyType],
    ["Date of loss", c.lossDate],
    ["Time limit", windowLabel(c)],
    ["Deadline", deadline(c) ?? ""],
  ];
  const fmt = (rs: string[][]) => rs.map((r) => r.map(cell).join(",")).join("\r\n");
  return `${fmt(head)}\r\n\r\n${fmt([CSV_HEADER, ...rows])}\r\n`;
}

export function csvFileName(c: Claim) {
  const base = c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "claim";
  return `depreciation-claim-${base}.csv`;
}
