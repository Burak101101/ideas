import { db, entriesFor, yearOptions } from "@/lib/db";
import { annotate } from "@/lib/calc";
import { SECTOR_LABEL } from "@/lib/cn";
import { currentYear, isCanonicalYearParam, parseYear, todayIso } from "@/lib/date";
import { redirect } from "next/navigation";
import { cnDisplay, kg } from "@/lib/format";
import { deleteEntry, deleteImport } from "@/app/actions";
import { YearSelect } from "@/app/components/year-select";
import { ConfirmButton } from "@/app/components/confirm-button";
import { btnDanger, card, th, td } from "@/app/ui";
import { AddForm, UploadForm } from "./forms";

export const dynamic = "force-dynamic";

function ScopeBadge({ r }: { r: ReturnType<typeof annotate>[number] }) {
  if (r.inScope)
    return (
      <span className="inline-flex flex-wrap gap-1">
        <span className="rounded bg-teal-100 px-1.5 py-0.5 text-xs font-medium text-teal-900">In scope · {SECTOR_LABEL[r.sector!]}</span>
        {r.check && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900" title="Short or partly covered code — check the full 8-digit CN code">check code</span>}
      </span>
    );
  if (r.sector) return <span className="rounded bg-stone-100 px-1.5 py-0.5 text-xs text-stone-700">CBAM · {SECTOR_LABEL[r.sector]} (not in 50 t)</span>;
  return <span className="rounded bg-stone-100 px-1.5 py-0.5 text-xs text-stone-600">Out of scope</span>;
}

export default async function Declarations({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const rawYear = (await searchParams).year;
  const year = parseYear(rawYear);
  if (!isCanonicalYearParam(rawYear, year)) redirect(`/declarations?year=${year}`);
  const [entries, years, imports] = await Promise.all([entriesFor(year), yearOptions(currentYear()), db.import.findMany({ where: { year }, orderBy: { id: "desc" }, include: { _count: { select: { entries: true } } } })]);
  const rows = annotate(entries);
  const today = todayIso();
  const defaultDate = today.startsWith(`${year}-`) ? today : `${year}-01-01`;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold">Declarations — {year}</h1>
        <YearSelect year={year} years={years} />
      </div>

      <section className={card} aria-labelledby="up-h">
        <h2 id="up-h" className="font-semibold">Upload a broker export</h2>
        <p className="mb-3 mt-1 text-xs text-stone-600">
          CSV with a header row: <code className="rounded bg-stone-100 px-1">date, declaration_no, cn_code, net_mass_kg, broker</code>. Column order can vary; comma or semicolon separated;
          dates as 2026-03-05 or 05.03.2026; decimal comma or point. If a mass like <code className="rounded bg-stone-100 px-1">1,500</code> could mean 1.5 kg or 1 500 kg and the
          file gives no other clue, the row is skipped — pick the number format and upload again. One row may be at most 2,000 t. Rows dated outside {year} are skipped. Re-uploading the same file is safe — repeats are marked as duplicates.
        </p>
        <UploadForm year={year} />
      </section>

      <section className={card} aria-labelledby="add-h">
        <h2 id="add-h" className="mb-3 font-semibold">Add a row by hand</h2>
        <AddForm year={year} defaultDate={defaultDate} />
      </section>

      <section className={card} aria-labelledby="rows-h">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="rows-h" className="font-semibold">
            Rows ({rows.length})
          </h2>
          <p className="text-xs text-stone-500">
            Duplicate = same declaration no., 8-digit CN code and net mass as an earlier row; it is not counted.
          </p>
        </div>
        {rows.length === 0 ? (
          <p className="mt-2 text-sm text-stone-500">No rows for {year}.</p>
        ) : (
          <div className="relative -mx-4 mt-2 overflow-x-auto sm:mx-0">
            <table className="w-full min-w-[720px]" data-testid="rows">
              <thead>
                <tr className="border-b border-stone-200">
                  <th className={th}>Date</th>
                  <th className={th}>Declaration</th>
                  <th className={th}>CN code</th>
                  <th className={th}>Scope</th>
                  <th className={`${th} text-right`}>Net mass</th>
                  <th className={th}>Broker</th>
                  <th className={th}>
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id} data-testid="row" className={`border-b border-stone-100 align-top ${r.duplicateOf ? "bg-stone-50 text-stone-400" : ""}`}>
                    <td className={`${td} whitespace-nowrap tabular-nums`}>{r.date}</td>
                    <td className={`${td} break-all`}>{r.declarationNo || <span className="text-stone-400">—</span>}</td>
                    <td className={`${td} whitespace-nowrap tabular-nums`}>{cnDisplay(r.cnCode)}</td>
                    <td className={td}>
                      <span className="flex flex-wrap gap-1">
                        <ScopeBadge r={r} />
                        {r.duplicateOf !== null && <span className="rounded bg-red-100 px-1.5 py-0.5 text-xs font-medium text-red-800">Duplicate · not counted</span>}
                        {r.sameDeclAs !== null && (
                          <span className="rounded bg-amber-100 px-1.5 py-0.5 text-xs text-amber-900" title="Same declaration and CN code as an earlier row but a different mass. Counted; delete it if it is a repeat.">
                            same declaration + CN — counted
                          </span>
                        )}
                      </span>
                    </td>
                    <td className={`${td} whitespace-nowrap text-right tabular-nums ${r.duplicateOf ? "line-through" : ""}`}>{kg(r.massG)}</td>
                    <td className={`${td} break-words`}>{r.broker || <span className="text-stone-400">—</span>}</td>
                    <td className={td}>
                      <form action={deleteEntry}>
                        <input type="hidden" name="id" value={r.id} />
                        <ConfirmButton message="Delete this row?" className={btnDanger} label={`Delete row ${r.declarationNo || r.id} ${r.cnCode}`}>
                          Delete
                        </ConfirmButton>
                      </form>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {imports.length > 0 && (
        <section className={card} aria-labelledby="imp-h">
          <h2 id="imp-h" className="font-semibold">
            Uploads
          </h2>
          <ul className="mt-2 divide-y divide-stone-100 text-sm">
            {imports.map((i) => (
              <li key={i.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <span className="break-all">
                  {i.fileName} <span className="text-stone-500">· {i._count.entries} rows · {i.createdAt.toISOString().slice(0, 10)}</span>
                </span>
                <form action={deleteImport}>
                  <input type="hidden" name="id" value={i.id} />
                  <ConfirmButton message={`Delete ${i.fileName} and its ${i._count.entries} rows?`} className={btnDanger}>
                    Delete upload
                  </ConfirmButton>
                </form>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
