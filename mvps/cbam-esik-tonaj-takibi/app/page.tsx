import Link from "next/link";
import { db, entriesFor, yearOptions } from "@/lib/db";
import { summarize, THRESHOLD_G, type Bucket } from "@/lib/calc";
import { currentYear, isCanonicalYearParam, parseYear, todayIso } from "@/lib/date";
import { redirect } from "next/navigation";
import { longDate, pct, tonnes } from "@/lib/format";
import { card, th, td } from "./ui";
import { YearSelect } from "./components/year-select";
import { Checklist } from "./components/checklist";

export const dynamic = "force-dynamic";

function Breakdown({ title, rows, total, testid }: { title: string; rows: Bucket[]; total: number; testid: string }) {
  return (
    <section className={card} aria-label={title}>
      <h2 className="font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="mt-2 text-sm text-stone-500">Nothing counted yet.</p>
      ) : (
        <table className="mt-2 w-full" data-testid={testid}>
          <thead>
            <tr className="border-b border-stone-200">
              <th className={th}>Name</th>
              <th className={`${th} text-right`}>Rows</th>
              <th className={`${th} text-right`}>Net mass</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key} className="border-b border-stone-100 last:border-0">
                <td className={`${td} [overflow-wrap:anywhere]`}>{r.label}</td>
                <td className={`${td} text-right tabular-nums`}>{r.rows}</td>
                <td className={`${td} text-right tabular-nums`}>{tonnes(r.massG)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t border-stone-300 font-medium">
              <td className={td}>Total</td>
              <td className={`${td} text-right tabular-nums`}>{rows.reduce((s, r) => s + r.rows, 0)}</td>
              <td className={`${td} text-right tabular-nums`}>{tonnes(total)}</td>
            </tr>
          </tfoot>
        </table>
      )}
    </section>
  );
}

export default async function Dashboard({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const rawYear = (await searchParams).year;
  const year = parseYear(rawYear);
  if (!isCanonicalYearParam(rawYear, year)) redirect(`/?year=${year}`);
  const [entries, years, checks] = await Promise.all([entriesFor(year), yearOptions(currentYear()), db.checklistItem.findMany({ where: { year, done: true } })]);
  const s = summarize(entries, year, todayIso());
  const barPct = Math.min(100, s.pct);
  const f = s.forecast;
  const q = `?year=${year}`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">CBAM threshold — {year}</h1>
        <YearSelect year={year} years={years} />
      </div>

      {s.rowCount === 0 && (
        <div className={card}>
          <p className="text-sm text-stone-700">
            No declarations for {year} yet. <Link href={`/declarations${q}`} className="font-medium text-teal-800 underline">Upload a broker CSV or add a row</Link> to start tracking.
          </p>
        </div>
      )}

      {f.kind === "exceeded" ? (
        <div role="alert" className="rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-900">
          <strong>Threshold exceeded.</strong> Cumulative in-scope imports passed 50 t on {longDate(f.date)}
          {f.declarationNo ? ` (declaration ${f.declarationNo})` : ""}. Imports of CBAM goods need authorised-declarant status; check the steps below with your customs adviser.
        </div>
      ) : s.warning ? (
        <div role="alert" data-testid="warning-band" className="rounded-lg border border-amber-300 bg-amber-100 p-4 text-sm text-amber-950">
          <strong>{pct(s.pct)} of the 50 t threshold used.</strong> Only {tonnes(s.remainingG)} left for {year}. Start the authorisation steps before the next large shipment.
        </div>
      ) : null}

      <section className={card} aria-label="Threshold progress">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Counted toward 50 t</p>
            <p className="text-3xl font-semibold tabular-nums" data-testid="counted">
              {tonnes(s.countedG)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-medium uppercase tracking-wide text-stone-500">Remaining</p>
            <p className="text-3xl font-semibold tabular-nums text-teal-800" data-testid="remaining">
              {tonnes(s.remainingG)}
            </p>
          </div>
        </div>
        <div
          className="mt-3 h-3 overflow-hidden rounded-full bg-stone-200"
          role="progressbar"
          aria-label="Share of threshold used"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(barPct)}
        >
          <div className={`h-full ${s.pct >= 100 ? "bg-red-600" : s.warning ? "bg-amber-500" : "bg-teal-700"}`} style={{ width: `${barPct}%` }} />
        </div>
        <p className="mt-1 flex justify-between text-xs text-stone-500">
          <span data-testid="pct">{pct(s.pct)} used</span>
          <span>threshold {tonnes(THRESHOLD_G)}</span>
        </p>

        <div className="mt-4 border-t border-stone-100 pt-3 text-sm" data-testid="forecast">
          {f.kind === "projected" && (
            <p>
              At the current pace (≈ {tonnes(f.perMonthG)} per month) you would reach 50 t on{" "}
              <strong data-testid="forecast-date">{longDate(f.date)}</strong>
              {f.withinYear ? <span className="text-amber-800"> — within {year}.</span> : <span className="text-stone-600"> — after the year ends, so not expected in {year} (the count restarts on 1 January).</span>}
            </p>
          )}
          {f.kind === "exceeded" && (
            <p>
              Crossed 50 t on <strong data-testid="forecast-date">{longDate(f.date)}</strong>.
            </p>
          )}
          {f.kind === "closed" && <p>{year} is over — this is the final total for the year.</p>}
          {f.kind === "none" && <p className="text-stone-500">No in-scope imports yet, so no forecast.</p>}
        </div>
        {(s.notCountedG > 0 || s.duplicateCount > 0) && (
          <p className="mt-2 text-xs text-stone-500">
            Not counted: {tonnes(s.notCountedG)} outside the threshold scope
            {s.duplicateCount > 0 && `, ${s.duplicateCount} duplicate row${s.duplicateCount === 1 ? "" : "s"}`}.{" "}
            <Link href={`/declarations${q}`} className="underline">
              See rows
            </Link>
          </p>
        )}
      </section>

      {s.atRisk && <Checklist year={year} done={checks.map((c) => c.key)} />}

      <div className="grid gap-5 md:grid-cols-2">
        <Breakdown title="By sector" rows={s.bySector} total={s.countedG} testid="by-sector" />
        <Breakdown title="By customs broker" rows={s.byBroker} total={s.countedG} testid="by-broker" />
      </div>

      <p className="text-sm">
        <Link href={`/summary${q}`} className="font-medium text-teal-800 underline">
          Open printable annual summary →
        </Link>
      </p>
    </div>
  );
}
