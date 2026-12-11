import { addMonths } from "./dates";
import { formatUsd } from "./money";
import type { Rule } from "./rule-types";
import { bucket, lateFeeEstimate, monthsLate, nextDue, type Bucket } from "./schedule";
import { stateName } from "./states";
import type { AppState } from "./types";
import type { IcsEvent } from "./ics";

export type Renewal = {
  code: string;
  rule: Rule | undefined;
  due: string | null;
  approximate: boolean;
  bucket: Bucket | "missing";
  monthsLate: number;
  lateFeeUsd: number | null;
};

/** One entry per registered state, sorted by due date (missing dates last). */
export function renewals(s: AppState, rules: Record<string, Rule>, today: string): Renewal[] {
  return Object.entries(s.registrations)
    .map(([code, reg]): Renewal => {
      const rule = rules[code];
      const d = rule ? nextDue(rule, reg, s.fiscalYearEndMonth) : reg.lastFiled ? { date: addMonths(reg.lastFiled, 12), approximate: true } : null;
      if (!d) return { code, rule, due: null, approximate: false, bucket: "missing", monthsLate: 0, lateFeeUsd: null };
      const b = bucket(d.date, today);
      return {
        code, rule, due: d.date, approximate: d.approximate, bucket: b,
        monthsLate: monthsLate(d.date, today),
        lateFeeUsd: b === "overdue" && rule ? lateFeeEstimate(rule, d.date, today) : null,
      };
    })
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999") || a.code.localeCompare(b.code));
}

export function icsEvents(list: Renewal[]): IcsEvent[] {
  return list
    .filter((r): r is Renewal & { due: string } => !!r.due)
    .map((r) => {
      const name = stateName(r.code);
      const parts = [
        r.rule ? `Documents: ${r.rule.documents.join("; ")}` : "No rule on file — check the state's requirements.",
        r.rule ? `Fee: ${r.rule.fee.text}` : "",
        r.rule ? `Late filing: ${r.rule.lateFee.text}` : "",
        r.approximate ? "Date is approximate (12 months after the last filing)." : "",
        r.rule ? `Official source: ${r.rule.sourceUrl}` : "",
      ].filter(Boolean);
      return {
        uid: `${r.code}-${r.due}@donor-state-register`,
        date: r.due,
        summary: `Charity registration renewal due: ${name}`,
        description: parts.join("\n"),
        url: r.rule?.sourceUrl,
      };
    });
}

export const lateFeeText = (r: Renewal) =>
  r.lateFeeUsd === null ? null : `${formatUsd(r.lateFeeUsd * 100, { whole: true })} (${r.monthsLate} month${r.monthsLate === 1 ? "" : "s"} × ${formatUsd((r.rule?.lateFee.perMonthUsd ?? 0) * 100, { whole: true })})`;
