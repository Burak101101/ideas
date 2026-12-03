"use client";
import { daysBetween, formatDate } from "@/lib/dates";
import { COUNTRIES, FREQ_LABEL, chosenSchedule } from "@/lib/rules";
import { upcomingDeadlines } from "@/lib/schedule";
import type { AppState } from "@/lib/types";
import { badge, card, h2 } from "./ui";

export function Deadlines({ state, today }: { state: AppState; today: string }) {
  const rules = COUNTRIES.filter((c) => state.countries.includes(c.code));
  const list = upcomingDeadlines(
    rules.map((c) => ({ country: c.code, schedule: chosenSchedule(c, state.scheduleChoice), registeredOn: state.registrations[c.code]?.date || undefined })),
    today,
    12,
  );
  const name = (code: string) => COUNTRIES.find((c) => c.code === code)?.name ?? code;
  return (
    <section aria-labelledby="dl-h" className="space-y-4">
      <h2 id="dl-h" className={h2}>5. Reporting deadlines (next 12 months)</h2>
      {list.length === 0 ? (
        <p className={`${card} text-sm text-ink/70`}>Pick countries in step 1 to see their reporting deadlines.</p>
      ) : (
        <ol aria-label="Upcoming deadlines" className="space-y-2">
          {list.map((d) => {
            const left = daysBetween(today, d.due);
            const registered = !!state.registrations[d.country]?.number.trim();
            return (
              <li key={`${d.country}-${d.due}-${d.schedule.id}`} className={`${card} flex flex-wrap items-center gap-x-4 gap-y-1 py-3`}>
                <time dateTime={d.due} className="w-28 font-semibold tabular-nums">{formatDate(d.due)}</time>
                <span className={`${badge} ${left <= 14 ? "bg-clay-soft text-clay" : "bg-forest-soft text-forest"}`}>{left === 0 ? "today" : `in ${left} days`}</span>
                <span className="font-medium">{name(d.country)}</span>
                <span className="text-sm">{d.schedule.label} · {FREQ_LABEL[d.schedule.frequency].toLowerCase()} · period {d.period}</span>
                {!registered && <span className={`${badge} bg-ochre-soft text-ochre`}>not registered yet</span>}
                <a className="ml-auto text-sm text-forest underline" href={d.schedule.sourceUrl} target="_blank" rel="noreferrer">source</a>
              </li>
            );
          })}
        </ol>
      )}
      <p className="text-xs text-ink/60">Periods that ended before your registration date are left out. Dates follow the published rule; your packaging scheme contract may add its own reporting dates.</p>
    </section>
  );
}
