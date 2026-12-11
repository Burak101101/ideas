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
  if (rule.renewal.kind === "anniversary") return { date: anniversary, approximate: false };
  if (!(fyeMonth >= 1 && fyeMonth <= 12)) return { date: anniversary, approximate: true };
  const months = rule.renewal.months;
  const y0 = Number(anniversary.slice(0, 4));
  let best = "";
  for (let y = y0 - 2; y <= y0 + 1; y++) {
    const fye = iso(y, fyeMonth, daysInMonth(y, fyeMonth));
    const due = endOfMonthShift(fye, months);
    if (!best || Math.abs(daysBetween(anniversary, due)) < Math.abs(daysBetween(anniversary, best))) best = due;
  }
  return { date: best, approximate: false };
}

/** FYE (a month end) + N months, landing on the end of that month (e.g. Dec 31 + 4 → Apr 30). */
function endOfMonthShift(monthEnd: string, n: number) {
  const [y, m] = addMonths(monthEnd.slice(0, 8) + "01", n).split("-").map(Number);
  return iso(y, m, daysInMonth(y, m));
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
