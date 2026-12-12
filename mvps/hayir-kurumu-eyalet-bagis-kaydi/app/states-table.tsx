"use client";
import { totalsByState, verdict, VERDICT_LABEL, type Verdict } from "@/lib/aggregate";
import { formatDate } from "@/lib/dates";
import { formatUsd } from "@/lib/money";
import { RULES, RULES_BY_CODE } from "@/lib/rules";
import { stateName } from "@/lib/states";
import type { AppState } from "@/lib/types";
import type { Update } from "./page";
import { badge, card, h2 } from "./ui";

const VERDICT_STYLE: Record<Verdict, string> = {
  register: "bg-clay-soft text-clay",
  below: "bg-forest-soft text-forest",
  "below-filing": "bg-ochre-soft text-ochre",
  "no-rule": "bg-ochre-soft text-ochre",
  none: "bg-paper text-ink/60",
};

export function StatesTable({ state, update, today }: { state: AppState; update: Update; today: string }) {
  const { totals, outside, start } = totalsByState(state.donations, today);
  const seen = new Set(totals.map((t) => t.state));
  const extra = [...new Set([...RULES.map((r) => r.code), ...Object.keys(state.registrations)])]
    .filter((c) => !seen.has(c))
    .sort((a, b) => stateName(a).localeCompare(stateName(b)))
    .map((c) => ({ state: c, cents: 0, count: 0 }));
  const rows = [...totals, ...extra];

  /** Track a registration or an exemption filing (one at a time per state); keeps the entered date when switching. */
  function toggle(code: string, kind: "registration" | "exemption", on: boolean) {
    update((s) => {
      const registrations = { ...s.registrations };
      const lastFiled = registrations[code]?.lastFiled ?? "";
      if (on) registrations[code] = kind === "exemption" ? { lastFiled, kind } : { lastFiled };
      else delete registrations[code];
      return { ...s, registrations };
    });
  }
  const tracked = (code: string, kind: "registration" | "exemption") => {
    const r = state.registrations[code];
    return !!r && (r.kind === "exemption" ? "exemption" : "registration") === kind;
  };

  return (
    <section aria-labelledby="states-h" role="region" className="space-y-3">
      <h2 id="states-h" className={h2}>2. Where do your donors live?</h2>
      <div className={`${card} space-y-3`}>
        <p className="text-sm text-ink/80">
          Donations from {formatDate(start)} (exclusive) to {formatDate(today)} — the last 12 months.
          {outside > 0 && <> {outside} older or future-dated donations are not counted.</>}
          {" "}States compare the limit with their own reporting year, so treat a total close to the limit as a reason to check.
        </p>
        <div className="overflow-x-auto">
          <table aria-label="Donations by state" className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line text-xs uppercase tracking-wide text-ink/70">
              <tr>
                <th scope="col" className="py-2 pr-3">State</th>
                <th scope="col" className="py-2 pr-3 text-right">Donations</th>
                <th scope="col" className="py-2 pr-3 text-right">Count</th>
                <th scope="col" className="py-2 pr-3">Status</th>
                <th scope="col" className="py-2 pr-3">Exemption limit</th>
                <th scope="col" className="py-2">Track</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => {
                const rule = RULES_BY_CODE[t.state];
                const v = verdict(t.cents, rule, t.count);
                const name = stateName(t.state);
                return (
                  <tr key={t.state} className="border-b border-line/60 align-top">
                    <th scope="row" className="py-2 pr-3 font-medium">{name} <span className="text-ink/50">{t.state}</span></th>
                    <td className="py-2 pr-3 text-right tabular-nums">{formatUsd(t.cents)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{t.count}</td>
                    <td className="py-2 pr-3"><span className={`${badge} ${VERDICT_STYLE[v]}`}>{VERDICT_LABEL[v]}</span></td>
                    <td className="py-2 pr-3">
                      {rule ? (
                        <>
                          <span>{rule.threshold ? rule.threshold.text : "No size exemption"}</span>{" "}
                          <a href={rule.sourceUrl} target="_blank" rel="noreferrer" className="text-forest underline" aria-label={`Official source for ${name}`}>source</a>
                          {v === "below-filing" && rule.exemptionFiling && (
                            <span className="mt-1 block text-ochre">
                              To do: {rule.exemptionFiling.text}.{" "}
                              <a href={rule.exemptionFiling.sourceUrl} target="_blank" rel="noreferrer" className="underline" aria-label={`Exemption filing source for ${name}`}>source</a>
                            </span>
                          )}
                        </>
                      ) : <span className="text-ink/60">Check the state yourself</span>}
                    </td>
                    <td className="space-y-1 py-2">
                      <label className="flex items-center gap-1.5 whitespace-nowrap">
                        <input
                          type="checkbox"
                          aria-label={`Registered in ${name}`}
                          checked={tracked(t.state, "registration")}
                          onChange={(e) => toggle(t.state, "registration", e.target.checked)}
                          className="h-4 w-4 accent-forest"
                        />
                        <span className="text-xs text-ink/70" aria-hidden>Registered</span>
                      </label>
                      {rule?.exemptionFiling && (
                        <label className="flex items-center gap-1.5 whitespace-nowrap">
                          <input
                            type="checkbox"
                            aria-label={`Track exemption filing in ${name}`}
                            checked={tracked(t.state, "exemption")}
                            onChange={(e) => toggle(t.state, "exemption", e.target.checked)}
                            className="h-4 w-4 accent-ochre"
                          />
                          <span className="text-xs text-ink/70" aria-hidden>Exemption</span>
                        </label>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
