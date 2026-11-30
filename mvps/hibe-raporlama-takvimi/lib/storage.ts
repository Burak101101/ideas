import {
  isIsoDate,
  MAX_CENTS,
  REPORT_KINDS,
  REPORT_STATUSES,
  type BudgetLine,
  type Expense,
  type Grant,
  type Report,
} from "./model";

export const STORAGE_KEY = "grant-report-calendar:v1";
export const EXPORT_FORMAT = "grant-report-calendar";

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown) => typeof x === "string";
const cents = (x: unknown) => typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= MAX_CENTS;

function isReport(x: unknown): x is Report {
  return (
    isObj(x) &&
    str(x.id) &&
    (REPORT_KINDS as readonly unknown[]).includes(x.kind) &&
    str(x.title) &&
    isIsoDate(x.dueDate) &&
    (REPORT_STATUSES as readonly unknown[]).includes(x.status)
  );
}
const isLine = (x: unknown): x is BudgetLine => isObj(x) && str(x.id) && str(x.name) && cents(x.plannedCents);
const isExpense = (x: unknown): x is Expense =>
  isObj(x) && str(x.id) && str(x.lineId) && isIsoDate(x.date) && cents(x.amountCents) && str(x.note);

export function isGrant(x: unknown): x is Grant {
  if (
    !(
      isObj(x) &&
      str(x.id) &&
      str(x.funder) &&
      str(x.name) &&
      cents(x.amountCents) &&
      isIsoDate(x.startDate) &&
      isIsoDate(x.endDate) &&
      Array.isArray(x.reports) &&
      x.reports.every(isReport) &&
      Array.isArray(x.budget) &&
      x.budget.every(isLine) &&
      Array.isArray(x.expenses) &&
      x.expenses.every(isExpense)
    )
  )
    return false;
  const lineIds = new Set((x.budget as BudgetLine[]).map((l) => l.id));
  return (x.expenses as Expense[]).every((e) => lineIds.has(e.lineId));
}

export function loadData(storage: Pick<Storage, "getItem"> | undefined): Grant[] {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isGrant) : [];
  } catch {
    return [];
  }
}

export function saveData(storage: Pick<Storage, "setItem"> | undefined, grants: Grant[]): boolean {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(grants));
    return true;
  } catch {
    return false;
  }
}

export function exportJson(grants: Grant[], now: Date = new Date()): string {
  return JSON.stringify({ format: EXPORT_FORMAT, version: 1, exportedAt: now.toISOString(), grants }, null, 2);
}

export function parseImport(text: string): { grants: Grant[]; error: string | null } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { grants: [], error: "This file is not valid JSON." };
  }
  if (!isObj(parsed) || parsed.format !== EXPORT_FORMAT || !Array.isArray(parsed.grants))
    return { grants: [], error: "This file is not an export from this app." };
  if (parsed.version !== 1) return { grants: [], error: "This export was made by a newer version of the app." };
  const bad = parsed.grants.findIndex((g) => !isGrant(g));
  if (bad >= 0) return { grants: [], error: `Grant #${bad + 1} in the file is invalid. Nothing was imported.` };
  return { grants: parsed.grants as Grant[], error: null };
}
