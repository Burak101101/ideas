"use client";
import { COUNTRIES, FREQ_LABEL, REP_LABEL, chosenSchedule } from "@/lib/rules";
import type { AppState } from "@/lib/types";
import { badge, card, h2, input, label } from "./ui";

const repTone = { "required-if-not-established": "bg-clay-soft text-clay", optional: "bg-forest-soft text-forest", unclear: "bg-ochre-soft text-ochre" };

export function Countries({ state, update }: { state: AppState; update: (f: (s: AppState) => AppState) => void }) {
  const toggle = (code: string) =>
    update((s) => ({ ...s, countries: s.countries.includes(code) ? s.countries.filter((c) => c !== code) : [...s.countries, code] }));
  const selected = COUNTRIES.filter((c) => state.countries.includes(c.code));
  return (
    <section aria-labelledby="countries-h" className="space-y-4">
      <h2 id="countries-h" className={h2}>1. Where you sell</h2>
      <fieldset className={card}>
        <legend className="sr-only">Countries you sell to</legend>
        <p className="mb-3 text-sm text-ink/80">Tick every EU country you ship to directly to consumers.</p>
        <div className="flex flex-wrap gap-2">
          {COUNTRIES.map((c) => (
            <label key={c.code} className={`flex cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-sm ${state.countries.includes(c.code) ? "border-forest bg-forest-soft" : "border-line bg-white"}`}>
              <input type="checkbox" checked={state.countries.includes(c.code)} onChange={() => toggle(c.code)} />
              {c.name} <span className="text-ink/50">{c.code}</span>
            </label>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink/60">Rule data covers these {COUNTRIES.length} countries so far. Other EU countries still show up in your weight table if they appear in your orders.</p>
      </fieldset>
      {selected.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {selected.map((c) => {
            const sched = chosenSchedule(c, state.scheduleChoice);
            return (
              <article key={c.code} aria-label={`${c.name} rules`} className={card}>
                <h3 className="text-base font-semibold">{c.name}</h3>
                <dl className="mt-3 space-y-3 text-sm">
                  <div>
                    <dt className={label}>Registration body</dt>
                    <dd><a className="text-forest underline" href={c.registry.url} target="_blank" rel="noreferrer">{c.registry.name}</a></dd>
                    <dd className="mt-1 text-ink/70">{c.registryNote}</dd>
                  </div>
                  <div>
                    <dt className={label}>Reporting</dt>
                    <dd>
                      <span data-testid="frequency" className="font-medium">{FREQ_LABEL[sched.frequency]}</span> — {sched.label}{" "}
                      <a className="text-forest underline" href={sched.sourceUrl} target="_blank" rel="noreferrer">source</a>
                    </dd>
                    <dd className="mt-1 text-ink/70">{sched.appliesWhen}</dd>
                    {c.schedules.length > 1 && (
                      <dd className="mt-2">
                        <label className={label} htmlFor={`sched-${c.code}`}>Reporting schedule for {c.name}</label>
                        <select id={`sched-${c.code}`} className={input} value={sched.id}
                          onChange={(e) => update((s) => ({ ...s, scheduleChoice: { ...s.scheduleChoice, [c.code]: e.target.value } }))}>
                          {c.schedules.map((o) => <option key={o.id} value={o.id}>{FREQ_LABEL[o.frequency]} — {o.appliesWhen.split(" (")[0]}</option>)}
                        </select>
                      </dd>
                    )}
                  </div>
                  <div>
                    <dt className={label}>Authorised representative</dt>
                    <dd><span className={`${badge} ${repTone[c.representative.status]}`}>{REP_LABEL[c.representative.status]}</span></dd>
                    <dd className="mt-1 text-ink/70">{c.representative.note}{" "}
                      <a className="text-forest underline" href={c.representative.sourceUrl} target="_blank" rel="noreferrer">source</a></dd>
                  </div>
                  <div>
                    <dt className={label}>Sources</dt>
                    <dd>
                      <ul className="list-disc pl-5">
                        {c.sources.map((s) => <li key={s.url}><a className="text-forest underline" href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>)}
                      </ul>
                    </dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
