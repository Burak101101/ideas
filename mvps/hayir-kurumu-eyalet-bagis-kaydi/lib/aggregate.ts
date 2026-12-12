import { addMonths } from "./dates";
import type { Rule } from "./rule-types";
import type { Donation } from "./types";

export type StateTotal = { state: string; cents: number; count: number };

/** Donations in the 12 months ending today: date in (today − 12 months, today]. */
export function windowStart(today: string) {
  return addMonths(today, -12);
}

export function totalsByState(donations: Donation[], today: string) {
  const start = windowStart(today);
  const map = new Map<string, StateTotal>();
  let outside = 0;
  for (const d of donations) {
    if (d.date <= start || d.date > today) { outside++; continue; }
    const t = map.get(d.state) ?? { state: d.state, cents: 0, count: 0 };
    t.cents += d.cents;
    t.count++;
    map.set(d.state, t);
  }
  const totals = [...map.values()].sort((a, b) => b.cents - a.cents || a.state.localeCompare(b.state));
  return { totals, outside, start };
}

export type Verdict = "register" | "below" | "below-filing" | "no-rule" | "none";

/** count = donations from the state in the window; 0 → "none" (nothing to decide yet). */
export function verdict(cents: number, rule: Rule | undefined, count = 1): Verdict {
  if (count === 0) return "none";
  if (!rule) return "no-rule";
  if (!rule.threshold) return "register";
  const t = rule.threshold;
  const over = t.registerAt === "atOrOver" ? cents >= t.cents : cents > t.cents;
  return over ? "register" : rule.exemptionFiling ? "below-filing" : "below";
}

export const VERDICT_LABEL: Record<Verdict, string> = {
  register: "Registration recommended",
  below: "Below threshold",
  "below-filing": "Below threshold — exemption filing required",
  "no-rule": "Not in rule table",
  none: "No donations",
};
