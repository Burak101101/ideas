export const REPORT_KINDS = ["narrative", "financial"] as const;
export type ReportKind = (typeof REPORT_KINDS)[number];
export const REPORT_STATUSES = ["pending", "submitted"] as const;
export type ReportStatus = (typeof REPORT_STATUSES)[number];

export type Report = {
  id: string;
  kind: ReportKind;
  /** Optional label, e.g. "Interim report". */
  title: string;
  dueDate: string; // YYYY-MM-DD
  status: ReportStatus;
};

export type BudgetLine = { id: string; name: string; plannedCents: number };

export type Expense = { id: string; lineId: string; date: string; amountCents: number; note: string };

export type Grant = {
  id: string;
  funder: string;
  /** Optional program / grant name. */
  name: string;
  amountCents: number;
  startDate: string;
  endDate: string;
  reports: Report[];
  budget: BudgetLine[];
  expenses: Expense[];
};

/** Days before the due date at which a pending report is flagged "due soon". */
export const SOON_DAYS = 14;
export const MAX_CENTS = 99_999_999_999; // just under $1B

const ISO = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(s: unknown): s is string {
  if (typeof s !== "string" || !ISO.test(s)) return false;
  const [y, m, d] = s.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

function toUtc(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

export function daysBetween(fromIso: string, toIso: string): number {
  return Math.round((toUtc(toIso) - toUtc(fromIso)) / 86_400_000);
}

export function addDays(iso: string, days: number): string {
  return new Date(toUtc(iso) + days * 86_400_000).toISOString().slice(0, 10);
}

/** Today's date in the viewer's local time zone, as YYYY-MM-DD. */
export function localToday(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export type ParsedAmount = { cents: number; error: string | null; empty: boolean };

/** Parses a dollar amount typed by the user into integer cents. Never rounds silently. */
export function parseAmount(raw: string): ParsedAmount {
  const s = raw.replace(/[$,\s]/g, "");
  if (s === "") return { cents: 0, error: null, empty: true };
  if (!/^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return { cents: 0, error: "Enter a number.", empty: false };
  const n = Number(s);
  if (n < 0) return { cents: 0, error: "Amount can't be negative.", empty: false };
  if (!Number.isFinite(n) || n * 100 > MAX_CENTS) return { cents: 0, error: "Amount is too large.", empty: false };
  const cents = n * 100;
  if (Math.abs(cents - Math.round(cents)) > 1e-6) return { cents: 0, error: "Use at most 2 decimal places.", empty: false };
  return { cents: Math.round(cents), error: null, empty: false };
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export function formatMoney(cents: number): string {
  return usd.format(cents / 100);
}

/** Cents → plain editable string ("1500.5" → "1500.50"). */
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2);
}

export type ReportFlag = "soon" | "overdue" | null;

export function reportFlag(r: Pick<Report, "dueDate" | "status">, today: string): ReportFlag {
  if (r.status === "submitted") return null;
  const d = daysBetween(today, r.dueDate);
  if (d < 0) return "overdue";
  if (d <= SOON_DAYS) return "soon";
  return null;
}

export type UpcomingRow = { grant: Grant; report: Report; daysLeft: number; flag: ReportFlag };

export function upcomingReports(grants: Grant[], today: string): UpcomingRow[] {
  const rows: UpcomingRow[] = [];
  for (const grant of grants)
    for (const report of grant.reports)
      rows.push({ grant, report, daysLeft: daysBetween(today, report.dueDate), flag: reportFlag(report, today) });
  return rows.sort(
    (a, b) =>
      a.report.dueDate.localeCompare(b.report.dueDate) ||
      a.grant.funder.localeCompare(b.grant.funder) ||
      a.report.kind.localeCompare(b.report.kind),
  );
}

export type LineSummary = {
  line: BudgetLine;
  plannedCents: number;
  spentCents: number;
  remainingCents: number;
  /** Spent as % of planned; null when nothing was planned. */
  percent: number | null;
};

const pct = (spent: number, planned: number) => (planned > 0 ? (spent / planned) * 100 : null);

export function budgetSummary(g: Grant) {
  const lines: LineSummary[] = g.budget.map((line) => {
    const spentCents = g.expenses.filter((e) => e.lineId === line.id).reduce((s, e) => s + e.amountCents, 0);
    return {
      line,
      plannedCents: line.plannedCents,
      spentCents,
      remainingCents: line.plannedCents - spentCents,
      percent: pct(spentCents, line.plannedCents),
    };
  });
  const plannedCents = lines.reduce((s, l) => s + l.plannedCents, 0);
  const spentCents = lines.reduce((s, l) => s + l.spentCents, 0);
  return {
    lines,
    total: { plannedCents, spentCents, remainingCents: plannedCents - spentCents, percent: pct(spentCents, plannedCents) },
  };
}

export function formatPercent(p: number | null): string {
  if (p === null) return "—";
  return `${Number.isInteger(p) ? p : p.toFixed(1)}%`;
}

export type GrantInput = { funder: string; amount: string; startDate: string; endDate: string };
export type GrantErrors = Partial<Record<keyof GrantInput, string>>;

export function validateGrantInput(v: GrantInput): GrantErrors {
  const e: GrantErrors = {};
  if (!v.funder.trim()) e.funder = "Enter the funder's name.";
  const a = parseAmount(v.amount);
  if (a.empty) e.amount = "Enter the award amount.";
  else if (a.error) e.amount = a.error;
  if (!isIsoDate(v.startDate)) e.startDate = "Enter a start date.";
  if (!isIsoDate(v.endDate)) e.endDate = "Enter an end date.";
  else if (isIsoDate(v.startDate) && v.endDate < v.startDate) e.endDate = "End date must be on or after the start date.";
  return e;
}

export function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function kindLabel(k: ReportKind): string {
  return k === "narrative" ? "Narrative" : "Financial";
}

export function reportLabel(r: Pick<Report, "kind" | "title">): string {
  return r.title.trim() ? `${r.title.trim()} (${r.kind})` : `${kindLabel(r.kind)} report`;
}

export function grantLabel(g: Pick<Grant, "funder" | "name">): string {
  return g.name.trim() ? `${g.funder} — ${g.name.trim()}` : g.funder;
}
