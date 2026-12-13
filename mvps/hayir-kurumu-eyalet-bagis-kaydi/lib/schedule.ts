import { addMonths, daysBetween, daysInMonth, iso } from "./dates";
import type { Rule } from "./rule-types";
import type { Registration } from "./types";

export type Due = { date: string; approximate: boolean };

/** Year of the latest fiscal year end (last day of fyeMonth) strictly before the filing date. */
export function coveredFyYear(lastFiled: string, fyeMonth: number) {
  const y = Number(lastFiled.slice(0, 4));
  const end = iso(y, fyeMonth, daysInMonth(y, fyeMonth));
  return end < lastFiled ? y : y - 1;
}

/** True when the filing came within 3 months after a fiscal year end — it may be a late filing for the year before. */
export function filedSoonAfterFye(lastFiled: string, fyeMonth: number) {
  if (!(fyeMonth >= 1 && fyeMonth <= 12) || !lastFiled) return false;
  const y = coveredFyYear(lastFiled, fyeMonth);
  return lastFiled <= addMonths(iso(y, fyeMonth, daysInMonth(y, fyeMonth)), 3);
}

/** Why a last-filing date cannot be used, or null. */
export function filingDateProblem(d: string, today: string): string | null {
  if (!d) return null;
  if (d > today) return "The date is in the future — enter the day the filing was actually sent.";
  if (d < addMonths(today, -120)) return "The date is more than 10 years ago — check it.";
  return null;
}

/**
 * Next renewal due date after the last filing.
 * - Anniversary rules: last filing + 12 months.
 * - Fiscal-year rules with a known fiscal year end: the filing is taken to cover the latest fiscal year that ended before it
 *   (or the year the user picked, up to 2 years earlier); the next due date is the deadline for the fiscal year after that.
 * - Fiscal-year rules without a fiscal year end: anniversary, flagged approximate.
 */
export function nextDue(rule: Rule, reg: Registration | undefined, fyeMonth: number): Due | null {
  if (!reg?.lastFiled) return null;
  const anniversary = addMonths(reg.lastFiled, 12);
  const r = rule.renewal;
  if (r.kind === "anniversary") return { date: anniversary, approximate: false };
  if (r.kind === "unknown" || !(fyeMonth >= 1 && fyeMonth <= 12)) return { date: anniversary, approximate: true };
  const auto = coveredFyYear(reg.lastFiled, fyeMonth);
  const fy = reg.fyCovered !== undefined && reg.fyCovered <= auto && reg.fyCovered >= auto - 2 ? reg.fyCovered : auto;
  return { date: fyeDeadline(fy + 1, fyeMonth, r.month, r.day), approximate: false };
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
