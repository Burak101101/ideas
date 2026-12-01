import { isIsoDate } from "./dates";
import { emptyLedger, MAX_OVERDUE_DAYS, type Allocation, type Job, type Ledger, type Payment } from "./ledger";
import { MAX_CENTS } from "./money";

export const STORAGE_KEY = "signing-fee-matcher:v1";
export const EXPORT_FORMAT = "signing-fee-matcher";

type Obj = Record<string, unknown>;
const isObj = (x: unknown): x is Obj => !!x && typeof x === "object" && !Array.isArray(x);
const str = (x: unknown): x is string => typeof x === "string";
const cents = (x: unknown) => typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= MAX_CENTS;

const isJob = (x: unknown): x is Job =>
  isObj(x) && str(x.id) && isIsoDate(x.date) && str(x.company) && !!x.company.trim() && str(x.orderNo) && cents(x.feeCents);
const isPayment = (x: unknown): x is Payment =>
  isObj(x) && str(x.id) && isIsoDate(x.date) && str(x.description) && cents(x.amountCents) && (x.amountCents as number) > 0;
const isAlloc = (x: unknown): x is Allocation =>
  isObj(x) && str(x.id) && str(x.paymentId) && str(x.jobId) && cents(x.amountCents) && (x.amountCents as number) > 0;

export function isLedger(x: unknown): x is Ledger {
  if (!isObj(x) || !Array.isArray(x.jobs) || !Array.isArray(x.payments) || !Array.isArray(x.allocations) || !isObj(x.settings))
    return false;
  const d = x.settings.overdueDays;
  if (!(typeof d === "number" && Number.isInteger(d) && d >= 0 && d <= MAX_OVERDUE_DAYS)) return false;
  if (!x.jobs.every(isJob) || !x.payments.every(isPayment) || !x.allocations.every(isAlloc)) return false;
  const jobIds = new Set((x.jobs as Job[]).map((j) => j.id));
  const payments = new Map((x.payments as Payment[]).map((p) => [p.id, p]));
  if (jobIds.size !== x.jobs.length || payments.size !== x.payments.length) return false;
  const perPayment = new Map<string, number>();
  for (const a of x.allocations as Allocation[]) {
    if (!jobIds.has(a.jobId) || !payments.has(a.paymentId)) return false;
    perPayment.set(a.paymentId, (perPayment.get(a.paymentId) ?? 0) + a.amountCents);
  }
  return [...perPayment].every(([id, total]) => total <= payments.get(id)!.amountCents);
}

export function loadData(storage: Pick<Storage, "getItem"> | undefined): Ledger {
  try {
    const raw = storage?.getItem(STORAGE_KEY);
    if (!raw) return emptyLedger();
    const parsed = JSON.parse(raw);
    return isLedger(parsed) ? parsed : emptyLedger();
  } catch {
    return emptyLedger();
  }
}

export function saveData(storage: Pick<Storage, "setItem"> | undefined, l: Ledger): boolean {
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify(l));
    return true;
  } catch {
    return false;
  }
}

export function exportJson(l: Ledger, now: Date = new Date()): string {
  return JSON.stringify({ format: EXPORT_FORMAT, version: 1, exportedAt: now.toISOString(), ledger: l }, null, 2);
}

export function parseImport(text: string): { ledger: Ledger; error: string | null } {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { ledger: emptyLedger(), error: "This file is not valid JSON." };
  }
  if (!isObj(parsed) || parsed.format !== EXPORT_FORMAT || !("ledger" in parsed))
    return { ledger: emptyLedger(), error: "This file is not an export from this app." };
  if (parsed.version !== 1) return { ledger: emptyLedger(), error: "This export was made by a newer version of the app." };
  if (!isLedger(parsed.ledger)) return { ledger: emptyLedger(), error: "The file's data is invalid or inconsistent. Nothing was imported." };
  return { ledger: parsed.ledger, error: null };
}
