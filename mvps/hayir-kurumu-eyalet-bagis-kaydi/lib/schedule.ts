import { addMonths, daysBetween, daysInMonth, iso } from "./dates";
import type { Rule } from "./rule-types";
import type { Registration } from "./types";

export type Due = { date: string; approximate: boolean };

/**
 * Next renewal due date after the last filing.
 * - Anniversary rules: last filing + 12 months.
 * - Fiscal-year rules with a known fiscal year end: the yearly deadline (FYE + N months) closest to the anniversary.
 * - Fiscal-year rules without a fiscal year end: anniversary, flagged approximate.
 */
export function nextDue(rule: Rule, reg: Registration | undefined, fyeMonth: number): Due | null {
  if (!reg?.lastFiled) return null;
  const anniversary = addMonths(reg.lastFiled, 12);
  const r = rule.renewal;
  if (r.kind === "anniversary") return { date: anniversary, approximate: false };
  if (r.kind === "unknown" || !(fyeMonth >= 1 && fyeMonth <= 12)) return { date: anniversary, approximate: true };
  const y0 = Number(anniversary.slice(0, 4));
  let best = "";
  for (let y = y0 - 2; y <= y0 + 1; y++) {
    const due = fyeDeadline(y, fyeMonth, r.month, r.day);
    if (!best || Math.abs(daysBetween(anniversary, due)) < Math.abs(daysBetween(anniversary, best))) best = due;
  }
  return { date: best, approximate: false };
}

/** Deadline for the fiscal year ending in (fyeYear, fyeMonth): the `month`-th month after it, on `day` (or its last day). */
export function fyeDeadline(fyeYear: number, fyeMonth: number, month: number, day: number | "end") {
  const [y, m] = addMonths(iso(fyeYear, fyeMonth, 1), month).split("-").map(Number);
  const dim = daysInMonth(y, m);
  return iso(y, m, day === "end" ? dim : Math.min(day, dim));
}

export type Bucket = "overdue" | "soon" | "later";

export function bucket(due: string, today: string): Bucket {
  if (due < today) return "overdue";
  return daysBetween(today, due) <= 90 ? "soon" : "later";
}

/** Started months since the due date (1 on the first day late). */
export function monthsLate(due: string, today: string) {
  if (today <= due) return 0;
  let n = 1;
  while (addMonths(due, n) < today) n++;
  return n;
}

/** Estimated late fee in whole dollars, or null when the rule has no flat monthly fee. */
export function lateFeeEstimate(rule: Rule, due: string, today: string): number | null {
  const per = rule.lateFee.perMonthUsd;
  if (per === null) return null;
  return monthsLate(due, today) * per;
}
