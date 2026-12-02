import { daysBetween, isIsoDate } from "./dates";
import { newId } from "./id";
import { formatMoney, parseAmount } from "./money";

export type Job = { id: string; date: string; company: string; orderNo: string; feeCents: number };
export type Payment = { id: string; date: string; description: string; amountCents: number };
export type Allocation = { id: string; paymentId: string; jobId: string; amountCents: number };
export type Settings = { overdueDays: number };
export type Ledger = { jobs: Job[]; payments: Payment[]; allocations: Allocation[]; settings: Settings };
export type JobStatus = "unpaid" | "partial" | "paid";

export const DEFAULT_OVERDUE_DAYS = 30;
export const MAX_OVERDUE_DAYS = 365;

export function emptyLedger(): Ledger {
  return { jobs: [], payments: [], allocations: [], settings: { overdueDays: DEFAULT_OVERDUE_DAYS } };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

export function jobPaidCents(l: Ledger, jobId: string): number {
  return sum(l.allocations.filter((a) => a.jobId === jobId).map((a) => a.amountCents));
}

export function jobOwedCents(l: Ledger, job: Job): number {
  return Math.max(0, job.feeCents - jobPaidCents(l, job.id));
}

export function jobStatus(l: Ledger, jobId: string): JobStatus {
  const job = l.jobs.find((j) => j.id === jobId);
  const paid = jobPaidCents(l, jobId);
  if (!job || paid === 0) return job && job.feeCents === 0 ? "paid" : "unpaid";
  return paid >= job.feeCents ? "paid" : "partial";
}

export function paymentAssignedCents(l: Ledger, paymentId: string): number {
  return sum(l.allocations.filter((a) => a.paymentId === paymentId).map((a) => a.amountCents));
}

export function paymentUnassignedCents(l: Ledger, paymentId: string): number {
  const p = l.payments.find((x) => x.id === paymentId);
  return p ? Math.max(0, p.amountCents - paymentAssignedCents(l, paymentId)) : 0;
}

export const STATUS_LABEL: Record<JobStatus, string> = { unpaid: "Unpaid", partial: "Partly paid", paid: "Paid" };

export function jobLabel(j: Job): string {
  return `${j.company}${j.orderNo ? ` #${j.orderNo}` : ""}`;
}

/* ---------- company names ---------- */

export function companyKey(name: string): string {
  return name.trim().toLowerCase().replace(/\s+/g, " ");
}

const GENERIC = new Set([
  "the", "and", "llc", "inc", "co", "corp", "company", "ltd", "title", "escrow", "closing", "closings", "services",
  "service", "signing", "signings", "group", "national", "settlement", "settlements", "agency", "solutions", "notary",
]);
const words = (s: string) => s.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);

/** True when the bank description seems to name the company (ignoring generic words like "Title" or "LLC"). */
export function descriptionMentions(description: string, company: string): boolean {
  const d = words(description);
  const compact = d.join("");
  const c = words(company);
  if (c.length && compact.includes(c.join(""))) return true;
  const dset = new Set(d);
  return c.some((w) => w.length >= 3 && !GENERIC.has(w) && dset.has(w));
}

/* ---------- jobs ---------- */

export type JobInput = { date: string; company: string; orderNo: string; fee: string };
export type JobErrors = Partial<Record<keyof JobInput, string>>;

export function validateJob(v: JobInput): { errors: JobErrors; job: Omit<Job, "id"> | null } {
  const errors: JobErrors = {};
  if (!isIsoDate(v.date)) errors.date = "Enter the signing date.";
  if (!v.company.trim()) errors.company = "Enter the company that hired you.";
  else if (v.company.trim().length > 120) errors.company = "Keep the company name under 120 characters.";
  if (v.orderNo.trim().length > 60) errors.orderNo = "Keep the order number under 60 characters.";
  const a = parseAmount(v.fee);
  if (a.empty) errors.fee = "Enter the fee.";
  else if (a.error) errors.fee = a.error;
  else if (a.cents === 0) errors.fee = "Fee must be more than $0.";
  if (Object.keys(errors).length) return { errors, job: null };
  return {
    errors,
    job: { date: v.date, company: v.company.trim().replace(/\s+/g, " "), orderNo: v.orderNo.trim(), feeCents: a.cents },
  };
}

export function removeJob(l: Ledger, jobId: string): Ledger {
  return { ...l, jobs: l.jobs.filter((j) => j.id !== jobId), allocations: l.allocations.filter((a) => a.jobId !== jobId) };
}

/* ---------- payments ---------- */

const payKey = (p: Omit<Payment, "id">) => `${p.date}|${p.amountCents}|${p.description.trim().toLowerCase()}`;

/**
 * Adds incoming rows, skipping ones already in the ledger (overlapping statements).
 * Duplicates are counted, not just keyed: if a row appears twice in the file and once in the
 * ledger, one copy is added — two identical same-day deposits are real, separate payments.
 */
export function importPayments(l: Ledger, rows: Omit<Payment, "id">[]): { ledger: Ledger; added: number; duplicates: number } {
  const existing = new Map<string, number>();
  for (const p of l.payments) existing.set(payKey(p), (existing.get(payKey(p)) ?? 0) + 1);
  const fresh: Payment[] = [];
  let duplicates = 0;
  for (const r of rows) {
    const k = payKey(r);
    const left = existing.get(k) ?? 0;
    if (left > 0) {
      existing.set(k, left - 1);
      duplicates++;
      continue;
    }
    fresh.push({ id: newId(), date: r.date, description: r.description, amountCents: r.amountCents });
  }
  return { ledger: { ...l, payments: [...l.payments, ...fresh] }, added: fresh.length, duplicates };
}

export function removePayment(l: Ledger, paymentId: string): Ledger {
  return {
    ...l,
    payments: l.payments.filter((p) => p.id !== paymentId),
    allocations: l.allocations.filter((a) => a.paymentId !== paymentId),
  };
}

export function removeAllocation(l: Ledger, allocationId: string): Ledger {
  return { ...l, allocations: l.allocations.filter((a) => a.id !== allocationId) };
}

/* ---------- matching ---------- */

/** Assigns parts of one payment to jobs. `split` maps jobId → cents. All-or-nothing. */
export function applySplit(l: Ledger, paymentId: string, split: Record<string, number>): { ledger: Ledger; error: string | null } {
  const p = l.payments.find((x) => x.id === paymentId);
  if (!p) return { ledger: l, error: "Payment not found." };
  const parts = Object.entries(split).filter(([, c]) => c > 0);
  if (!parts.length) return { ledger: l, error: "Enter an amount to assign to at least one job." };
  const total = sum(parts.map(([, c]) => c));
  const left = paymentUnassignedCents(l, paymentId);
  if (total > left) return { ledger: l, error: `That's ${formatMoney(total)} — more than the ${formatMoney(left)} left on this payment.` };
  for (const [jobId, c] of parts) {
    const job = l.jobs.find((j) => j.id === jobId);
    if (!job) return { ledger: l, error: "Job not found." };
    const owed = jobOwedCents(l, job);
    if (c > owed) return { ledger: l, error: `${formatMoney(c)} is more than the ${formatMoney(owed)} still owed on ${jobLabel(job)}.` };
  }
  let allocations = [...l.allocations];
  for (const [jobId, c] of parts) {
    const i = allocations.findIndex((a) => a.paymentId === paymentId && a.jobId === jobId);
    if (i >= 0) allocations[i] = { ...allocations[i], amountCents: allocations[i].amountCents + c };
    else allocations = [...allocations, { id: newId(), paymentId, jobId, amountCents: c }];
  }
  return { ledger: { ...l, allocations }, error: null };
}

/** Unpaid/partly paid jobs dated on or before the payment, oldest first. */
export function openJobsFor(l: Ledger, paymentId: string): Job[] {
  const p = l.payments.find((x) => x.id === paymentId);
  if (!p) return [];
  return l.jobs
    .filter((j) => j.date <= p.date && jobOwedCents(l, j) > 0)
    .sort((a, b) => a.date.localeCompare(b.date) || a.company.localeCompare(b.company));
}

/** Open jobs whose remaining balance equals the payment's unassigned amount; jobs named in the description first. */
export function candidateJobs(l: Ledger, paymentId: string): Job[] {
  const p = l.payments.find((x) => x.id === paymentId);
  const left = paymentUnassignedCents(l, paymentId);
  if (!p || left === 0) return [];
  const list = openJobsFor(l, paymentId).filter((j) => jobOwedCents(l, j) === left);
  const named = list.filter((j) => descriptionMentions(p.description, j.company));
  return [...named, ...list.filter((j) => !named.includes(j))];
}

const COMBO_POOL = 80;
const MAX_COMBOS = 5;

/** Sets of 2–3 open jobs whose balances add up to the unassigned amount (batch payouts). */
export function comboSuggestions(l: Ledger, paymentId: string): Job[][] {
  const p = l.payments.find((x) => x.id === paymentId);
  const target = paymentUnassignedCents(l, paymentId);
  if (!p || target === 0) return [];
  const pool = openJobsFor(l, paymentId)
    .filter((j) => jobOwedCents(l, j) < target)
    .slice(-COMBO_POOL);
  const owed = new Map(pool.map((j) => [j.id, jobOwedCents(l, j)]));
  const found: Job[][] = [];
  for (let a = 0; a < pool.length; a++)
    for (let b = a + 1; b < pool.length; b++) {
      const ab = owed.get(pool[a].id)! + owed.get(pool[b].id)!;
      if (ab === target) found.push([pool[a], pool[b]]);
      else if (ab < target)
        for (let c = b + 1; c < pool.length; c++)
          if (ab + owed.get(pool[c].id)! === target) found.push([pool[a], pool[b], pool[c]]);
    }
  const score = (js: Job[]) => {
    const oneCompany = new Set(js.map((j) => companyKey(j.company))).size === 1;
    const named = js.every((j) => descriptionMentions(p.description, j.company));
    return (oneCompany ? 2 : 0) + (named ? 1 : 0);
  };
  return found
    .map((js, i) => ({ js, s: score(js), i }))
    .sort((x, y) => y.s - x.s || x.js.length - y.js.length || x.i - y.i)
    .slice(0, MAX_COMBOS)
    .map((x) => x.js);
}

/* ---------- reports ---------- */

export type OverdueGroup = { company: string; owedCents: number; jobs: { job: Job; owedCents: number; daysOld: number }[] };

export function overdueByCompany(l: Ledger, today: string, days: number): OverdueGroup[] {
  const groups = new Map<string, OverdueGroup>();
  const late = l.jobs
    .filter((j) => jobOwedCents(l, j) > 0 && daysBetween(j.date, today) > days)
    .sort((a, b) => a.date.localeCompare(b.date));
  for (const job of late) {
    const k = companyKey(job.company);
    const g = groups.get(k) ?? { company: job.company, owedCents: 0, jobs: [] };
    const owed = jobOwedCents(l, job);
    g.owedCents += owed;
    g.jobs.push({ job, owedCents: owed, daysOld: daysBetween(job.date, today) });
    groups.set(k, g);
  }
  return [...groups.values()];
}

export type CompanyStat = { company: string; jobs: number; paidJobs: number; owedCents: number; avgDaysToPay: number | null };

/** Date the job became fully paid (latest payment that contributed), or null. */
export function paidOn(l: Ledger, job: Job): string | null {
  if (jobStatus(l, job.id) !== "paid") return null;
  const dates = l.allocations
    .filter((a) => a.jobId === job.id)
    .map((a) => l.payments.find((p) => p.id === a.paymentId)?.date)
    .filter((d): d is string => !!d)
    .sort();
  return dates.at(-1) ?? null;
}

export function companyStats(l: Ledger): CompanyStat[] {
  const m = new Map<string, CompanyStat & { totalDays: number }>();
  for (const j of l.jobs) {
    const k = companyKey(j.company);
    const s = m.get(k) ?? { company: j.company, jobs: 0, paidJobs: 0, owedCents: 0, avgDaysToPay: null, totalDays: 0 };
    s.jobs++;
    s.owedCents += jobOwedCents(l, j);
    const d = paidOn(l, j);
    if (d) {
      s.paidJobs++;
      s.totalDays += Math.max(0, daysBetween(j.date, d));
    }
    m.set(k, s);
  }
  return [...m.values()]
    .map(({ totalDays, ...s }) => ({ ...s, avgDaysToPay: s.paidJobs ? Math.round((totalDays / s.paidJobs) * 10) / 10 : null }))
    .sort((a, b) => a.company.localeCompare(b.company));
}
