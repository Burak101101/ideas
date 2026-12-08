import Link from "next/link";
import { notFound } from "next/navigation";
import { db, getSettings, quoteNumber } from "@/lib/db";
import { opHours, matCostCents, variancePct, opCostCents } from "@/lib/calc";
import { totalsOf, actualsOf } from "@/lib/view";
import { date, hours, money, num, pct } from "@/lib/format";
import { setStatus, deleteQuote, clearActuals } from "@/app/actions";
import { editBlockReason, transitionsFor } from "@/lib/rules";
import { btn, btnDanger, btnGhost, card, statusStyle, td, th } from "@/app/ui";
import { ActualsForm } from "./actuals-form";
import { ConfirmSubmit } from "@/app/components/client-buttons";

export const dynamic = "force-dynamic";


export default async function QuotePage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const q = await db.quote.findUnique({
    where: { id },
    include: { operations: { orderBy: { position: "asc" } }, materials: { orderBy: { position: "asc" } } },
  });
  if (!q) notFound();
  const s = await getSettings();
  const sym = s.currencySymbol;
  const t = totalsOf(q);
  const a = actualsOf(q);
  const hasActuals = q.operations.some((o) => o.actualHours !== null) || q.materials.some((m) => m.actualCostCents !== null);
  const editable = editBlockReason(q) === null;
  const moves = transitionsFor(q.status, hasActuals);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">{quoteNumber(q.id)}</h1>
        <span data-testid="status" className={`rounded-full px-2.5 py-0.5 text-xs font-semibold uppercase ${statusStyle[q.status]}`}>
          {q.status}
        </span>
        {q.completedAt && <span className="rounded-full bg-stone-800 px-2.5 py-0.5 text-xs font-semibold uppercase text-white">completed</span>}
        <div className="ml-auto flex flex-wrap gap-2">
          {editable && (
            <Link href={`/quotes/${q.id}/edit`} className={btnGhost}>
              Edit
            </Link>
          )}
          <Link href={`/quotes/${q.id}/print`} className={btnGhost}>
            Printable quote
          </Link>
        </div>
      </div>
      <p className="text-sm text-stone-600">
        <span className="font-medium text-stone-900">{q.customer}</span>
        {q.partName && <> · {q.partName}</>} · {q.quantity} pcs · margin {num(q.marginPct)}% · created {date(q.createdAt)}
      </p>

      <section className={`${card} flex flex-wrap items-center gap-2`} aria-label="Status">
        <span className="mr-2 text-sm text-stone-600">Outcome:</span>
        {moves.map((tr) => (
          <form key={tr.to} action={setStatus}>
            <input type="hidden" name="id" value={q.id} />
            <input type="hidden" name="status" value={tr.to} />
            <button className={tr.to === "won" ? btn : btnGhost}>{tr.label}</button>
          </form>
        ))}
        {moves.length === 0 && (
          <>
            <span className="text-sm text-stone-600" data-testid="outcome-locked">
              Actual hours are recorded, so this job stays won. To change the outcome or edit the quote, clear the actuals first.
            </span>
            <form action={clearActuals}>
              <input type="hidden" name="id" value={q.id} />
              <ConfirmSubmit className={btnGhost} message="Clear every actual hour and cost on this job? They can’t be recovered.">
                Clear actuals
              </ConfirmSubmit>
            </form>
          </>
        )}
      </section>

      <section className={card} aria-labelledby="est-h">
        <h2 id="est-h" className="font-semibold">Estimate</h2>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead>
              <tr className="border-b border-stone-200">
                <th className={th}>Machine / operation</th>
                <th className={th}>Setup</th>
                <th className={th}>Per part</th>
                <th className={th}>Total time</th>
                <th className={th}>Rate</th>
                <th className={`${th} text-right`}>Cost</th>
              </tr>
            </thead>
            <tbody>
              {q.operations.map((o) => (
                <tr key={o.id} className="border-b border-stone-100">
                  <td className={td}>
                    {o.machineName}
                    {o.description && <span className="text-stone-500"> · {o.description}</span>}
                  </td>
                  <td className={td}>{hours(o.setupHours)}</td>
                  <td className={td}>{hours(o.cycleHours)}</td>
                  <td className={td}>{hours(opHours(o, q.quantity))}</td>
                  <td className={td}>{money(o.rateCents, sym)}/h</td>
                  <td className={`${td} text-right`}>{money(opCostCents(o, q.quantity), sym)}</td>
                </tr>
              ))}
              {q.materials.map((m) => (
                <tr key={m.id} className="border-b border-stone-100">
                  <td className={td}>{m.materialName}</td>
                  <td className={td} colSpan={2}>
                    {num(m.qtyPerPart)} {m.unit}/part
                  </td>
                  <td className={td}>
                    {num(m.qtyPerPart * q.quantity)} {m.unit}
                  </td>
                  <td className={td}>
                    {money(m.unitPriceCents, sym)}/{m.unit}
                  </td>
                  <td className={`${td} text-right`}>{money(matCostCents(m, q.quantity), sym)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
          <dt className="text-stone-600">Total cost</dt>
          <dd data-testid="total-cost" className="font-medium">{money(t.costCents, sym)}</dd>
          <dt className="text-stone-600">Price</dt>
          <dd data-testid="price" className="font-semibold">{money(t.priceCents, sym)}</dd>
          <dt className="text-stone-600">Per part</dt>
          <dd data-testid="per-part" className="font-semibold">{money(t.perPartCents, sym)}</dd>
          <dt className="text-stone-600">Planned profit</dt>
          <dd className="font-medium">{money(t.profitCents, sym)}</dd>
        </dl>
        {q.notes && <p className="mt-3 whitespace-pre-wrap text-sm text-stone-600">Notes: {q.notes}</p>}
      </section>

      {q.status === "won" ? (
        <section className={card} aria-labelledby="act-h">
          <h2 id="act-h" className="font-semibold">Actuals — how did the job really go?</h2>
          <p className="mb-3 text-sm text-stone-600">Enter the real hours per operation and what the material really cost. Costs use the rates frozen on this quote.</p>
          <ActualsForm
            quoteId={q.id}
            symbol={sym}
            ops={q.operations.map((o, i) => ({ id: o.id, label: `${i + 1}. ${o.machineName}${o.description ? ` · ${o.description}` : ""}`, estHours: opHours(o, q.quantity), actual: o.actualHours === null ? "" : String(o.actualHours) }))}
            mats={q.materials.map((m, i) => ({ id: m.id, label: `${i + 1}. ${m.materialName}`, estCents: matCostCents(m, q.quantity), actual: m.actualCostCents === null ? "" : (m.actualCostCents / 100).toFixed(2) }))}
          />
          {hasActuals && (
            <div className="mt-5 rounded-md bg-stone-50 p-4" data-testid="actual-summary">
              <h3 className="text-sm font-semibold">Quote vs actual {a.complete ? "" : "(incomplete — missing lines count as 0)"}</h3>
              <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
                <dt className="text-stone-600">Quoted hours</dt>
                <dd>{hours(q.operations.reduce((s2, o) => s2 + opHours(o, q.quantity), 0))}</dd>
                <dt className="text-stone-600">Actual hours</dt>
                <dd>{hours(q.operations.reduce((s2, o) => s2 + (o.actualHours ?? 0), 0))}</dd>
                <dt className="text-stone-600">Time difference</dt>
                <dd data-testid="hours-variance" className="font-semibold">
                  {pct(variancePct(q.operations.reduce((s2, o) => s2 + opHours(o, q.quantity), 0), q.operations.reduce((s2, o) => s2 + (o.actualHours ?? 0), 0)))}
                </dd>
                <dt className="text-stone-600">Actual cost</dt>
                <dd>{money(a.costCents, sym)}</dd>
                <dt className="text-stone-600">Cost difference</dt>
                <dd data-testid="cost-variance" className="font-semibold">{pct(a.costVariancePct)}</dd>
                <dt className="text-stone-600">Actual profit</dt>
                <dd data-testid="actual-profit" className={`font-semibold ${a.profitCents < 0 ? "text-rose-700" : "text-emerald-700"}`}>
                  {money(a.profitCents, sym)}
                </dd>
              </dl>
              {a.complete && a.profitCents < 0 && <p className="mt-2 text-sm font-medium text-rose-700">This job lost money: actual cost is above the quoted price.</p>}
            </div>
          )}
        </section>
      ) : (
        <p className="text-sm text-stone-500">Mark the quote as won to record actual hours and material cost when the job is finished.</p>
      )}

      <form action={deleteQuote} className="pt-4">
        <input type="hidden" name="id" value={q.id} />
        <ConfirmSubmit className={btnDanger} message="Delete this quote and any recorded actuals?">Delete quote</ConfirmSubmit>
      </form>
    </div>
  );
}
