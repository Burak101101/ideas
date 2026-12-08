import Link from "next/link";
import { db, getSettings, quoteNumber } from "@/lib/db";
import { buildReport } from "@/lib/report";
import { totalsOf } from "@/lib/view";
import { isCompleteJob } from "@/lib/rules";
import { hours, money, pct } from "@/lib/format";
import { card, td, th } from "@/app/ui";

export const dynamic = "force-dynamic";

function verdict(v: number | null) {
  if (v === null) return "";
  if (Math.abs(v) < 2) return "quotes are on target";
  return v > 0 ? `you under-quote time by ${pct(v, false)} on average` : `you over-quote time by ${pct(-v, false)} on average`;
}

export default async function ReportPage() {
  const [flagged, s] = await Promise.all([
    db.quote.findMany({
      where: { status: "won", completedAt: { not: null } },
      orderBy: { completedAt: "desc" },
      include: { operations: true, materials: true },
    }),
    getSettings(),
  ]);
  // Only jobs with every actual filled in; a missing value must never be read as 0 hours.
  const done = flagged.filter(isCompleteJob);
  const sym = s.currencySymbol;
  const r = buildReport(
    done.map((q) => ({
      id: q.id,
      number: quoteNumber(q.id),
      customer: q.customer,
      quantity: q.quantity,
      priceCents: totalsOf(q).priceCents,
      operations: q.operations.map((o) => ({ ...o, actualHours: o.actualHours ?? 0 })),
      materials: q.materials.map((m) => ({ ...m, actualCostCents: m.actualCostCents ?? 0 })),
    })),
  );

  return (
    <div className="space-y-5">
      <h1 className="text-2xl font-semibold tracking-tight">Quote vs actual</h1>
      <p className="text-sm text-stone-600">
        Based on {done.length} completed job{done.length === 1 ? "" : "s"} (won quotes with actual hours and material cost entered).
      </p>
      {done.length === 0 ? (
        <p className={`${card} text-sm text-stone-600`}>
          Nothing to compare yet. Open a <Link href="/?status=won" className="text-amber-700 underline">won quote</Link> and enter the real hours when the job is done.
        </p>
      ) : (
        <>
          <section className={card} aria-labelledby="m-h">
            <h2 id="m-h" className="font-semibold">Time by machine</h2>
            <p className="text-xs text-stone-500">Positive = jobs took longer than quoted. Weighted by hours.</p>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[560px]" aria-label="Machines">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className={th}>Machine</th>
                    <th className={`${th} text-right`}>Operations</th>
                    <th className={`${th} text-right`}>Quoted</th>
                    <th className={`${th} text-right`}>Actual</th>
                    <th className={`${th} text-right`}>Avg. difference</th>
                  </tr>
                </thead>
                <tbody>
                  {r.machines.map((m) => (
                    <tr key={m.machineName} className="border-b border-stone-100" data-testid={`machine-${m.machineName}`}>
                      <td className={td}>
                        <span className="font-medium">{m.machineName}</span>
                        <div className="text-xs text-stone-500">{verdict(m.variancePct)}</div>
                      </td>
                      <td className={`${td} text-right`}>{m.operations}</td>
                      <td className={`${td} text-right`}>{hours(m.estimatedHours)}</td>
                      <td className={`${td} text-right`}>{hours(m.actualHours)}</td>
                      <td className={`${td} text-right font-semibold ${(m.variancePct ?? 0) > 2 ? "text-rose-700" : (m.variancePct ?? 0) < -2 ? "text-emerald-700" : ""}`}>
                        {pct(m.variancePct)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="mt-3 text-sm text-stone-600">
              Material: quoted {money(r.materials.estimatedCents, sym)}, actual {money(r.materials.actualCents, sym)} (
              <span className="font-medium">{pct(r.materials.variancePct)}</span>)
            </p>
          </section>

          <section className={card} aria-labelledby="l-h">
            <h2 id="l-h" className="font-semibold">Jobs that lost money</h2>
            {r.losing.length === 0 ? (
              <p className="mt-2 text-sm text-stone-600">None — every completed job covered its actual cost.</p>
            ) : (
              <ul className="mt-2 divide-y divide-stone-100 text-sm" aria-label="Losing jobs">
                {r.losing.map((j) => (
                  <li key={j.id} className="flex flex-wrap justify-between gap-2 py-2">
                    <Link href={`/quotes/${j.id}`} className="font-medium text-amber-800 underline">
                      {j.number} · {j.customer}
                    </Link>
                    <span>
                      price {money(j.priceCents, sym)} · actual cost {money(j.actualCostCents, sym)} ·{" "}
                      <span className="font-semibold text-rose-700">{money(j.profitCents, sym)}</span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className={card} aria-labelledby="j-h">
            <h2 id="j-h" className="font-semibold">All completed jobs</h2>
            <div className="mt-2 overflow-x-auto">
              <table className="w-full min-w-[640px]">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className={th}>Job</th>
                    <th className={`${th} text-right`}>Price</th>
                    <th className={`${th} text-right`}>Quoted cost</th>
                    <th className={`${th} text-right`}>Actual cost</th>
                    <th className={`${th} text-right`}>Cost diff.</th>
                    <th className={`${th} text-right`}>Profit</th>
                  </tr>
                </thead>
                <tbody>
                  {r.jobs.map((j) => (
                    <tr key={j.id} className="border-b border-stone-100">
                      <td className={td}>
                        <Link href={`/quotes/${j.id}`} className="text-amber-800 underline">
                          {j.number}
                        </Link>{" "}
                        · {j.customer}
                      </td>
                      <td className={`${td} text-right`}>{money(j.priceCents, sym)}</td>
                      <td className={`${td} text-right`}>{money(j.estimatedCostCents, sym)}</td>
                      <td className={`${td} text-right`}>{money(j.actualCostCents, sym)}</td>
                      <td className={`${td} text-right`}>{pct(j.costVariancePct)}</td>
                      <td className={`${td} text-right font-medium ${j.profitCents < 0 ? "text-rose-700" : ""}`}>{money(j.profitCents, sym)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
}
