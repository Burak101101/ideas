"use client";
import { renewals } from "@/lib/calendar";
import { formatDate, monthName } from "@/lib/dates";
import { RULES_BY_CODE } from "@/lib/rules";
import { stateName } from "@/lib/states";
import type { AppState } from "@/lib/types";
import type { Update } from "./page";
import { card, h2, input, label } from "./ui";

export function Registrations({ state, update, today }: { state: AppState; update: Update; today: string }) {
  const list = renewals(state, RULES_BY_CODE, today).sort((a, b) => stateName(a.code).localeCompare(stateName(b.code)));

  const setDate = (code: string, lastFiled: string) =>
    update((s) => ({ ...s, registrations: { ...s.registrations, [code]: { lastFiled } } }));

  return (
    <section aria-labelledby="reg-h" className="space-y-3">
      <h2 id="reg-h" className={h2}>3. Your registrations</h2>
      <div className={`${card} space-y-4`}>
        <div className="max-w-xs">
          <label htmlFor="fye" className={label}>Fiscal year ends in</label>
          <select id="fye" className={`${input} mt-1`} value={state.fiscalYearEndMonth}
            onChange={(e) => update((s) => ({ ...s, fiscalYearEndMonth: Number(e.target.value) }))}>
            <option value={0}>Not set</option>
            {Array.from({ length: 12 }, (_, i) => <option key={i + 1} value={i + 1}>{monthName(i + 1)}</option>)}
          </select>
          <p className="mt-1 text-xs text-ink/60">Some states set the renewal date from your fiscal year end. Without it, those dates are approximate.</p>
        </div>
        {list.length === 0 ? (
          <p className="text-sm text-ink/70">Tick &ldquo;Registered&rdquo; for a state in the table above to track its renewal.</p>
        ) : (
          <ul aria-label="Registered states" className="grid gap-3 md:grid-cols-2">
            {list.map((r) => {
              const name = stateName(r.code);
              const rule = r.rule;
              return (
                <li key={r.code} aria-label={name} className="space-y-2 rounded-lg border border-line p-3 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{name}</h3>
                    {rule && <a href={rule.sourceUrl} target="_blank" rel="noreferrer" className="text-forest underline">{rule.agency}</a>}
                  </div>
                  <div>
                    <label htmlFor={`filed-${r.code}`} className={label}>Last registration or renewal filed</label>
                    <input id={`filed-${r.code}`} type="date" max={today} className={`${input} mt-1`} value={state.registrations[r.code]?.lastFiled ?? ""}
                      onChange={(e) => setDate(r.code, e.target.value)} />
                  </div>
                  <p>
                    Next renewal:{" "}
                    {r.due ? <strong>{formatDate(r.due)}{r.approximate && " (approx.)"}</strong> : <span className="text-ink/60">enter the last filing date</span>}
                  </p>
                  {rule ? (
                    <>
                      <p className="text-ink/80">{rule.renewalText}</p>
                      <p><span className="font-medium">Fee:</span> {rule.fee.text}</p>
                      <p><span className="font-medium">Late filing:</span> {rule.lateFee.text}</p>
                      <div>
                        <span className="font-medium">Documents:</span>
                        <ul className="list-disc pl-5">{rule.documents.map((d) => <li key={d}>{d}</li>)}</ul>
                      </div>
                    </>
                  ) : (
                    <p className="text-ochre">This state is not in the rule table yet — the date assumes a yearly renewal. Check the state&apos;s own requirements.</p>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
