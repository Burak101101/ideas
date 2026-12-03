"use client";
import { getCountry, countryName } from "@/lib/rules";
import type { AppState, Registration } from "@/lib/types";
import { badge, card, h2, input, label } from "./ui";

const empty: Registration = { number: "", date: "", representative: "" };

export function Registrations({ state, update }: { state: AppState; update: (f: (s: AppState) => AppState) => void }) {
  const set = (code: string, patch: Partial<Registration>) =>
    update((s) => ({ ...s, registrations: { ...s.registrations, [code]: { ...(s.registrations[code] ?? empty), ...patch } } }));
  const missing = state.countries.filter((c) => !state.registrations[c]?.number.trim()).length;
  return (
    <section aria-labelledby="reg-h" className="space-y-4">
      <h2 id="reg-h" className={h2}>4. Your registrations</h2>
      {state.countries.length === 0 ? (
        <p className={`${card} text-sm text-ink/70`}>Pick the countries you sell to in step 1.</p>
      ) : (
        <>
          <p className="text-sm text-ink/80">{missing ? `${missing} of ${state.countries.length} countries still have no registration number.` : "Every selected country has a registration number."}</p>
          <ul aria-label="Registrations" className="space-y-3">
            {state.countries.map((code) => {
              const r = state.registrations[code] ?? empty;
              const name = getCountry(code)?.name ?? countryName(code);
              const ok = !!r.number.trim();
              return (
                <li key={code} aria-label={`${name} registration`} className={`${card} grid gap-3 sm:grid-cols-[10rem_1fr_10rem_1fr] sm:items-end`}>
                  <div>
                    <div className="font-semibold">{name}</div>
                    {ok ? <span className={`${badge} bg-forest-soft text-forest`}>registered</span> : <span className={`${badge} bg-clay-soft text-clay`}>missing</span>}
                  </div>
                  <div><label className={label} htmlFor={`rn-${code}`}>Registration number for {name}</label>
                    <input id={`rn-${code}`} className={input} value={r.number} onChange={(e) => set(code, { number: e.target.value })} /></div>
                  <div><label className={label} htmlFor={`rd-${code}`}>Registered on ({code})</label>
                    <input id={`rd-${code}`} type="date" className={input} value={r.date} onChange={(e) => set(code, { date: e.target.value })} /></div>
                  <div><label className={label} htmlFor={`rr-${code}`}>Authorised representative ({code})</label>
                    <input id={`rr-${code}`} className={input} value={r.representative} placeholder="None" onChange={(e) => set(code, { representative: e.target.value })} /></div>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </section>
  );
}
