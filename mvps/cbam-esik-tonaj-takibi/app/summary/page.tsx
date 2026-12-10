import { db, entriesFor } from "@/lib/db";
import { annotate, summarize, THRESHOLD_G } from "@/lib/calc";
import { classify, SECTOR_LABEL } from "@/lib/cn";
import { isCanonicalYearParam, parseYear, todayIso } from "@/lib/date";
import { redirect } from "next/navigation";
import { cnDisplay, kg, longDate, pct, tonnes } from "@/lib/format";
import { PrintButton } from "./print-button";
import { ProfileForm } from "./profile-form";

export const dynamic = "force-dynamic";

const cell = "border-b border-stone-200 px-2 py-1 text-left align-top";

export default async function Summary({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const rawYear = (await searchParams).year;
  const year = parseYear(rawYear);
  if (!isCanonicalYearParam(rawYear, year)) redirect(`/summary?year=${year}`);
  const [entries, profile] = await Promise.all([entriesFor(year), db.profile.findUnique({ where: { id: 1 } })]);
  const companyName = profile?.companyName ?? "";
  const eori = profile?.eori ?? "";
  const today = todayIso();
  const s = summarize(entries, year, today);
  const rows = annotate(entries);
  const generated = new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC";

  const verdict =
    s.countedG >= THRESHOLD_G
      ? `Cumulative in-scope imports exceeded 50 t${s.forecast.kind === "exceeded" ? ` on ${longDate(s.forecast.date)}` : ""}.`
      : `Cumulative in-scope imports are below the 50 t threshold${s.forecast.kind === "closed" ? " for the full year" : ` as of ${longDate(today)}`}.`;

  return (
    <article className="mx-auto max-w-3xl space-y-5 bg-white p-4 text-sm sm:p-8 print:p-0">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">CBAM 50 t threshold — annual summary {year}</h1>
          <p className="mt-1 [overflow-wrap:anywhere]" data-testid="importer">
            Importer: <strong>{companyName || "not set"}</strong> · EORI: <strong>{eori || "not set"}</strong>
          </p>
          <p className="text-xs text-stone-500" data-testid="generated">
            Generated {generated} · {s.rowCount} rows · threshold {tonnes(THRESHOLD_G)} net mass per calendar year
          </p>
        </div>
        <PrintButton />
      </div>

      <section aria-labelledby="imp-h" className="rounded border border-stone-200 p-3 print:hidden">
        <h2 id="imp-h" className="text-sm font-medium">
          Importer details <span className="font-normal text-stone-500">(shown at the top of the summary; not printed here)</span>
        </h2>
        {(!companyName || !eori) && <p className="mt-1 text-xs text-amber-800">Add your company name and EORI so the summary shows whose imports these are.</p>}
        <div className="mt-3">
          <ProfileForm companyName={companyName} eori={eori} />
        </div>
      </section>

      <section aria-label="Totals" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          ["Counted", tonnes(s.countedG), "sum-counted"],
          ["Remaining", tonnes(s.remainingG), "sum-remaining"],
          ["Share used", pct(s.pct), "sum-pct"],
          ["Not counted", tonnes(s.notCountedG), "sum-notcounted"],
        ].map(([l, v, id]) => (
          <div key={id} className="rounded border border-stone-200 p-2">
            <p className="text-xs text-stone-500">{l}</p>
            <p className="text-lg font-semibold tabular-nums" data-testid={id}>
              {v}
            </p>
          </div>
        ))}
      </section>
      <p className="font-medium">{verdict}</p>

      <section aria-labelledby="cn-h">
        <h2 id="cn-h" className="mb-1 font-semibold">
          Counted mass by CN code
        </h2>
        <table className="w-full" data-testid="by-cn">
          <thead>
            <tr>
              <th className={cell}>CN code</th>
              <th className={cell}>Sector</th>
              <th className={`${cell} text-right`}>Rows</th>
              <th className={`${cell} text-right`}>Net mass</th>
            </tr>
          </thead>
          <tbody>
            {s.byCn.map((c) => {
              const sec = classify(c.key).sector;
              return (
                <tr key={c.key}>
                  <td className={`${cell} tabular-nums`}>{cnDisplay(c.key)}</td>
                  <td className={cell}>{sec ? SECTOR_LABEL[sec] : "—"}</td>
                  <td className={`${cell} text-right tabular-nums`}>{c.rows}</td>
                  <td className={`${cell} text-right tabular-nums`}>{tonnes(c.massG)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="font-semibold">
              <td className={cell} colSpan={3}>
                Total counted
              </td>
              <td className={`${cell} text-right tabular-nums`} data-testid="cn-total">
                {tonnes(s.countedG)}
              </td>
            </tr>
          </tfoot>
        </table>
      </section>

      <section aria-labelledby="rows-h">
        <h2 id="rows-h" className="mb-1 font-semibold">
          All rows
        </h2>
        <div className="relative overflow-x-auto">
          <table className="w-full min-w-[560px] text-xs" data-testid="summary-rows">
            <thead>
              <tr>
                <th className={cell}>Date</th>
                <th className={cell}>Declaration</th>
                <th className={cell}>CN code</th>
                <th className={`${cell} text-right`}>Net mass</th>
                <th className={cell}>Broker</th>
                <th className={cell}>Counted</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className={`${cell} whitespace-nowrap`}>{r.date}</td>
                  <td className={`${cell} break-all`}>{r.declarationNo || "—"}</td>
                  <td className={`${cell} whitespace-nowrap`}>{cnDisplay(r.cnCode)}</td>
                  <td className={`${cell} whitespace-nowrap text-right tabular-nums`}>{kg(r.massG)}</td>
                  <td className={`${cell} [overflow-wrap:anywhere]`}>{r.broker || "—"}</td>
                  <td className={cell}>{r.counted ? "yes" : r.duplicateOf !== null ? "no — duplicate" : "no — out of scope"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <p className="text-xs text-stone-500">
        Scope per Annex I of Regulation (EU) 2023/956 as amended; electricity and hydrogen are excluded from the 50 t threshold. Rows with the same declaration no., 8-digit CN code and net mass
        as an earlier row are treated as duplicates. Prepared from broker exports by the importer; not an official document.
      </p>
    </article>
  );
}
