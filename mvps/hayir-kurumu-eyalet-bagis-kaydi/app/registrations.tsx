"use client";
import { renewals } from "@/lib/calendar";
import { formatDate, monthName } from "@/lib/dates";
import { RULES_BY_CODE } from "@/lib/rules";
import { formatUsd } from "@/lib/money";
import { coveredFyYear, filedSoonAfterFye } from "@/lib/schedule";
import { stateName } from "@/lib/states";
import type { AppState } from "@/lib/types";
import type { Update } from "./page";
import { card, h2, input, label } from "./ui";

export function Registrations({ state, update, today }: { state: AppState; update: Update; today: string }) {
  const list = renewals(state, RULES_BY_CODE, today).sort((a, b) => stateName(a.code).localeCompare(stateName(b.code)));

  // A new filing date resets the fiscal-year choice (it was made for the old date).
  const setDate = (code: string, lastFiled: string) =>
    update((s) => {
      const { fyCovered: _drop, ...rest } = s.registrations[code] ?? { lastFiled: "" };
      void _drop;
      return { ...s, registrations: { ...s.registrations, [code]: { ...rest, lastFiled } } };
    });
  const setFy = (code: string, fy: number, auto: number) =>
    update((s) => {
      const { fyCovered: _drop, ...rest } = s.registrations[code];
      void _drop;
      return { ...s, registrations: { ...s.registrations, [code]: fy === auto ? rest : { ...rest, fyCovered: fy } } };
    });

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
          <p className="text-sm text-ink/70">Tick &ldquo;Registered&rdquo; (or &ldquo;Exemption&rdquo;, where a state wants a filing below its limit) in the table above to track it here.</p>
        ) : (
          <ul aria-label="Registered states" className="grid gap-3 md:grid-cols-2">
            {list.map((r) => {
              const name = stateName(r.code);
              const rule = r.rule;
              const reg = state.registrations[r.code];
              const ex = r.kind === "exemption" ? rule?.exemptionFiling : undefined;
              const fyRule = rule?.renewal.kind === "after-fye" && state.fiscalYearEndMonth > 0 && reg?.lastFiled && !r.problem && r.bucket !== "once" && r.bucket !== "register";
              const autoFy = fyRule ? coveredFyYear(reg.lastFiled, state.fiscalYearEndMonth) : 0;
              return (
                <li key={r.code} aria-label={name} className="space-y-2 rounded-lg border border-line p-3 text-sm">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{name}{ex && <span className="font-normal text-ochre"> — exemption filing</span>}</h3>
                    {rule && <a href={rule.sourceUrl} target="_blank" rel="noreferrer" className="text-forest underline">{rule.agency}</a>}
                  </div>
                  <div>
                    <label htmlFor={`filed-${r.code}`} className={label}>{ex ? "Exemption filed on" : "Last registration or renewal filed"}</label>
                    <input id={`filed-${r.code}`} type="date" max={today} className={`${input} mt-1`} value={reg?.lastFiled ?? ""}
                      aria-invalid={!!r.problem} aria-describedby={r.problem ? `filed-err-${r.code}` : undefined}
                      onChange={(e) => setDate(r.code, e.target.value)} />
                    {r.problem && <p id={`filed-err-${r.code}`} role="alert" className="mt-1 text-clay">{r.problem}</p>}
                  </div>
                  {fyRule && (
                    <div>
                      <label htmlFor={`fy-${r.code}`} className={label}>This filing was for the fiscal year ending</label>
                      <select id={`fy-${r.code}`} className={`${input} mt-1`} value={reg.fyCovered ?? autoFy}
                        onChange={(e) => setFy(r.code, Number(e.target.value), autoFy)}>
                        {[autoFy, autoFy - 1, autoFy - 2].map((y) => (
                          <option key={y} value={y}>{monthName(state.fiscalYearEndMonth)} {y}{y === autoFy ? " (latest before the filing)" : " (filed late)"}</option>
                        ))}
                      </select>
                      {filedSoonAfterFye(reg.lastFiled, state.fiscalYearEndMonth) && (reg.fyCovered ?? autoFy) === autoFy && (
                        <p className="mt-1 text-ochre">Filed within 3 months of your fiscal year end. If this was the return for the year before, pick it here — otherwise the next date will be a year late.</p>
                      )}
                    </div>
                  )}
                  {r.bucket === "register" && (
                    <div role="alert" className="rounded-md border border-clay bg-clay-soft p-2 text-clay">
                      <p><strong>Over the limit — register now.</strong> Donations from {name} in the last 12 months:{" "}
                        {formatUsd(r.overLimitCents ?? 0, { whole: true })}. The exemption covers only {rule?.threshold?.text}.</p>
                      <p className="mt-1">Tick &ldquo;Registered&rdquo; in the table above once you have filed the registration.</p>
                    </div>
                  )}
                  {r.bucket === "register" ? null : r.bucket === "once" ? (
                    <p><strong>One-time filing — no yearly renewal.</strong> Register if donations from {name} reach the limit.</p>
                  ) : (
                    <p>
                      {ex ? "Next exemption filing" : "Next renewal"}:{" "}
                      {r.due ? <strong>{formatDate(r.due)}{r.approximate && " (approx.)"}</strong> : <span className="text-ink/60">enter the last filing date</span>}
                    </p>
                  )}
                  {ex ? (
                    <>
                      <p className="text-ink/80">{ex.text}.</p>
                      <p><a href={ex.sourceUrl} target="_blank" rel="noreferrer" className="text-forest underline">Official source for the exemption filing</a></p>
                      <p className="text-ink/70">Below the limit: {rule?.threshold?.text}</p>
                    </>
                  ) : rule ? (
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
