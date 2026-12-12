import { addMonths } from "./dates";
import { formatUsd } from "./money";
import type { Rule } from "./rule-types";
import { bucket, filingDateProblem, lateFeeEstimate, monthsLate, nextDue, type Bucket } from "./schedule";
import { stateName } from "./states";
import type { AppState } from "./types";
import type { IcsEvent } from "./ics";

export type Renewal = {
  code: string;
  rule: Rule | undefined;
  /** "registration" or an exemption filing below the size limit. */
  kind: "registration" | "exemption";
  due: string | null;
  approximate: boolean;
  /** missing = no usable last filing date; once = one-time exemption filing already made. */
  bucket: Bucket | "missing" | "once";
  /** Why the entered last filing date is not used. */
  problem: string | null;
  monthsLate: number;
  lateFeeUsd: number | null;
};

/** One entry per registered state, sorted by due date (missing dates last). */
export function renewals(s: AppState, rules: Record<string, Rule>, today: string): Renewal[] {
  return Object.entries(s.registrations)
    .map(([code, reg]): Renewal => {
      const rule = rules[code];
      const kind = reg.kind === "exemption" && rule?.exemptionFiling ? "exemption" : "registration";
      const problem = filingDateProblem(reg.lastFiled, today);
      const base = { code, rule, kind, problem, monthsLate: 0, lateFeeUsd: null } as const;
      if (problem || !reg.lastFiled) return { ...base, due: null, approximate: false, bucket: "missing" };
      if (kind === "exemption" && rule?.exemptionFiling?.repeat === "once") return { ...base, due: null, approximate: false, bucket: "once" };
      const d = rule ? nextDue(rule, reg, s.fiscalYearEndMonth)! : { date: addMonths(reg.lastFiled, 12), approximate: true };
      const b = bucket(d.date, today);
      return {
        ...base, due: d.date, approximate: d.approximate, bucket: b,
        monthsLate: monthsLate(d.date, today),
        // Late fees in the rule table are for registrations; exemption filings only show the rule text.
        lateFeeUsd: b === "overdue" && rule && kind === "registration" ? lateFeeEstimate(rule, d.date, today) : null,
      };
    })
    .sort((a, b) => (a.due ?? "9999").localeCompare(b.due ?? "9999") || a.code.localeCompare(b.code));
}

export function icsEvents(list: Renewal[]): IcsEvent[] {
  return list
    .filter((r): r is Renewal & { due: string } => !!r.due)
    .map((r) => {
      const name = stateName(r.code);
      if (r.kind === "exemption" && r.rule?.exemptionFiling)
        return {
          uid: `${r.code}-exemption-${r.due}@donor-state-register`,
          date: r.due,
          summary: `Charity exemption filing due: ${name}`,
          description: [
            `Exemption filing: ${r.rule.exemptionFiling.text}`,
            r.approximate ? "Date is approximate (12 months after the last filing)." : "",
            `If donations from ${name} reach the limit, register instead.`,
            `Official source: ${r.rule.exemptionFiling.sourceUrl}`,
          ].filter(Boolean).join("\n"),
          url: r.rule.exemptionFiling.sourceUrl,
        };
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
