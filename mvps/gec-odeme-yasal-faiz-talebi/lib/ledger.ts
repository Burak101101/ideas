import { calculate, type Invoice, type RateChange, BASE_RATES } from "./late";

export function parseMoney(s: string): number | null {
  const clean = s.replace(/[£,\s]/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return null;
  const pence = Math.round(Number(clean) * 100);
  return pence > 0 ? pence : null;
}

export function formatGBP(pence: number): string {
  return "£" + (pence / 100).toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const clientKey = (c: string) => c.trim().replace(/\s+/g, " ").toLowerCase();

export type ClientSummary = {
  client: string;
  invoiceCount: number;
  overduePrincipalPence: number;
  interestPence: number;
  compensationPence: number;
  totalClaimPence: number;
  longestDelayDays: number;
};

export function summarizeByClient(invs: Invoice[], asOf: string, table: RateChange[] = BASE_RATES): ClientSummary[] {
  const map = new Map<string, ClientSummary>();
  for (const inv of invs) {
    const c = calculate(inv, asOf, table);
    const k = clientKey(inv.client);
    const s = map.get(k) ?? {
      client: inv.client.trim().replace(/\s+/g, " "), invoiceCount: 0, overduePrincipalPence: 0,
      interestPence: 0, compensationPence: 0, totalClaimPence: 0, longestDelayDays: 0,
    };
    s.invoiceCount++;
    if (c.status === "overdue") s.overduePrincipalPence += inv.amountPence;
    s.interestPence += c.interestPence;
    s.compensationPence += c.compensationPence;
    s.totalClaimPence += c.totalClaimPence;
    s.longestDelayDays = Math.max(s.longestDelayDays, c.daysLate);
    map.set(k, s);
  }
  return [...map.values()].sort(
    (a, b) => b.totalClaimPence + b.overduePrincipalPence - (a.totalClaimPence + a.overduePrincipalPence) || a.client.localeCompare(b.client),
  );
}

const cell = (v: string | number) => {
  let s = String(v);
  if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const gbp = (p: number) => (p / 100).toFixed(2);

export function toCSV(invs: Invoice[], asOf: string, table: RateChange[] = BASE_RATES): string {
  const head = [
    "client", "invoice_number", "amount_gbp", "issue_date", "due_date", "paid_date", "status",
    "days_late", "reference_date", "base_rate_pct", "statutory_rate_pct", "interest_gbp",
    "compensation_gbp", "total_claim_gbp", "total_due_gbp", "as_of",
  ];
  const rows = invs.map((inv) => {
    const c = calculate(inv, asOf, table);
    return [
      cell(inv.client), cell(inv.number), gbp(inv.amountPence), inv.issueDate, inv.dueDate, inv.paidDate ?? "",
      c.status, c.daysLate, c.referenceDate, c.baseRate.toFixed(2), c.annualRate.toFixed(2),
      gbp(c.interestPence), gbp(c.compensationPence), gbp(c.totalClaimPence), gbp(c.totalDuePence), asOf,
    ].join(",");
  });
  return [head.join(","), ...rows].join("\n") + "\n";
}
