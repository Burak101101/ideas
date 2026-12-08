"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { saveQuote } from "@/app/actions";
import { opHours, quoteTotals } from "@/lib/calc";
import { LIMITS, parseDecimal, type RawQuote } from "@/lib/parse";
import { money, hours, num } from "@/lib/format";
import { btn, btnGhost, card, input, label } from "@/app/ui";

type Machine = { id: number; name: string; hourlyRateCents: number };
type Material = { id: number; name: string; unit: string; unitPriceCents: number };

const d = (s: string) => parseDecimal(s) ?? 0;

export function QuoteForm({ id, initial, machines, materials, symbol }: { id: number | null; initial: RawQuote; machines: Machine[]; materials: Material[]; symbol: string }) {
  const [q, setQ] = useState<RawQuote>(initial);
  const [errors, setErrors] = useState<string[]>([]);
  const [pending, start] = useTransition();

  const qty = Math.max(0, Math.floor(d(q.quantity)));
  const opLines = q.operations.map((o) => {
    const m = machines.find((x) => String(x.id) === o.machineId);
    return { setupHours: d(o.setupHours), cycleHours: d(o.cycleHours), rateCents: m?.hourlyRateCents ?? 0, m };
  });
  const matLines = q.materials.map((l) => {
    const m = materials.find((x) => String(x.id) === l.materialId);
    return { qtyPerPart: d(l.qtyPerPart), unitPriceCents: m?.unitPriceCents ?? 0, m };
  });
  const t = qty > 0 ? quoteTotals({ quantity: qty, marginPct: d(q.marginPct), operations: opLines, materials: matLines }) : null;

  const set = (patch: Partial<RawQuote>) => setQ((p) => ({ ...p, ...patch }));
  const setOp = (i: number, patch: Partial<RawQuote["operations"][number]>) =>
    set({ operations: q.operations.map((o, j) => (j === i ? { ...o, ...patch } : o)) });
  const setMat = (i: number, patch: Partial<RawQuote["materials"][number]>) =>
    set({ materials: q.materials.map((o, j) => (j === i ? { ...o, ...patch } : o)) });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    start(async () => {
      const r = await saveQuote(id, q);
      if (r?.errors) setErrors(r.errors);
    });
  }

  const noRates = machines.length === 0 && materials.length === 0;

  return (
    <form onSubmit={submit} className="space-y-5" aria-label="Quote">
      {noRates && (
        <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
          Add your machines and materials on the <Link href="/rates" className="underline">Rates</Link> page first.
        </p>
      )}
      <section className={`${card} grid gap-3 sm:grid-cols-2`}>
        <label className={label}>
          Customer
          <input value={q.customer} onChange={(e) => set({ customer: e.target.value })} maxLength={LIMITS.customer} className={input} required />
        </label>
        <label className={label}>
          Part / drawing no.
          <input value={q.partName} onChange={(e) => set({ partName: e.target.value })} maxLength={LIMITS.partName} className={input} />
        </label>
        <label className={`${label} sm:col-span-2`}>
          Customer address / contact (shown on the printed quote)
          <textarea value={q.customerContact ?? ""} onChange={(e) => set({ customerContact: e.target.value })} maxLength={LIMITS.customerContact} rows={2} placeholder="Attn: buyer name, street, city" className={input} />
        </label>
        <label className={label}>
          Quantity (parts)
          <input value={q.quantity} onChange={(e) => set({ quantity: e.target.value })} inputMode="numeric" className={`${input} w-28`} required />
        </label>
        <label className={label}>
          Margin (% added on cost)
          <input value={q.marginPct} onChange={(e) => set({ marginPct: e.target.value })} inputMode="decimal" className={`${input} w-28`} required />
        </label>
      </section>

      <section className={card} aria-labelledby="ops-h">
        <h2 id="ops-h" className="font-semibold">Operations</h2>
        <p className="text-xs text-stone-500">Hours = setup + quantity × hours per part. Decimal comma or dot both work.</p>
        <div className="mt-3 space-y-3">
          {q.operations.map((o, i) => {
            const l = opLines[i];
            const h = opHours(l, qty);
            return (
              <div key={i} className="flex flex-wrap items-end gap-2 border-b border-stone-100 pb-3" data-testid={`op-row-${i + 1}`}>
                <label className={label}>
                  Machine
                  <select value={o.machineId} onChange={(e) => setOp(i, { machineId: e.target.value })} aria-label={`Machine ${i + 1}`} className={input}>
                    <option value="">Choose…</option>
                    {machines.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({money(m.hourlyRateCents, symbol)}/h)
                      </option>
                    ))}
                  </select>
                </label>
                <label className={label}>
                  Operation
                  <input value={o.description} onChange={(e) => setOp(i, { description: e.target.value })} aria-label={`Operation ${i + 1}`} maxLength={LIMITS.description} placeholder="e.g. Op 10 mill" className={`${input} w-40`} />
                </label>
                <label className={label}>
                  Setup h
                  <input value={o.setupHours} onChange={(e) => setOp(i, { setupHours: e.target.value })} aria-label={`Setup hours ${i + 1}`} inputMode="decimal" className={`${input} w-20`} />
                </label>
                <label className={label}>
                  h / part
                  <input value={o.cycleHours} onChange={(e) => setOp(i, { cycleHours: e.target.value })} aria-label={`Hours per part ${i + 1}`} inputMode="decimal" className={`${input} w-20`} />
                </label>
                <div className="min-w-32 text-sm">
                  <div className="text-xs text-stone-500">{hours(h)}</div>
                  <div className="font-medium" data-testid={`op-cost-${i + 1}`}>{money(Math.round(h * l.rateCents), symbol)}</div>
                </div>
                <button type="button" onClick={() => set({ operations: q.operations.filter((_, j) => j !== i) })} className="text-xs text-stone-500 underline hover:text-red-700">
                  Remove
                </button>
              </div>
            );
          })}
        </div>
        <button type="button" className={`${btnGhost} mt-3`} onClick={() => set({ operations: [...q.operations, { machineId: machines.length === 1 ? String(machines[0].id) : "", description: "", setupHours: "", cycleHours: "" }] })}>
          + Add operation
        </button>
      </section>

      <section className={card} aria-labelledby="mats-h">
        <h2 id="mats-h" className="font-semibold">Materials</h2>
        <p className="text-xs text-stone-500">Amount per finished part, including drop/scrap.</p>
        <div className="mt-3 space-y-3">
          {q.materials.map((l, i) => {
            const c = matLines[i];
            return (
              <div key={i} className="flex flex-wrap items-end gap-2 border-b border-stone-100 pb-3" data-testid={`mat-row-${i + 1}`}>
                <label className={label}>
                  Material
                  <select value={l.materialId} onChange={(e) => setMat(i, { materialId: e.target.value })} aria-label={`Material ${i + 1}`} className={input}>
                    <option value="">Choose…</option>
                    {materials.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.name} ({money(m.unitPriceCents, symbol)}/{m.unit})
                      </option>
                    ))}
                  </select>
                </label>
                <label className={label}>
                  Per part{c.m ? ` (${c.m.unit})` : ""}
                  <input value={l.qtyPerPart} onChange={(e) => setMat(i, { qtyPerPart: e.target.value })} aria-label={`Amount per part ${i + 1}`} inputMode="decimal" className={`${input} w-24`} />
                </label>
                <div className="min-w-32 text-sm">
                  <div className="text-xs text-stone-500">
                    {num(c.qtyPerPart * qty)} {c.m?.unit ?? ""} total
                  </div>
                  <div className="font-medium">{money(Math.round(c.qtyPerPart * qty * c.unitPriceCents), symbol)}</div>
                </div>
                <button type="button" onClick={() => set({ materials: q.materials.filter((_, j) => j !== i) })} className="text-xs text-stone-500 underline hover:text-red-700">
                  Remove
                </button>
              </div>
            );
          })}
        </div>
        <button type="button" className={`${btnGhost} mt-3`} onClick={() => set({ materials: [...q.materials, { materialId: materials.length === 1 ? String(materials[0].id) : "", qtyPerPart: "" }] })}>
          + Add material
        </button>
      </section>

      <section className={card}>
        <label className={label}>
          Notes for the customer (lead time, finish, terms)
          <textarea value={q.notes} onChange={(e) => set({ notes: e.target.value })} maxLength={LIMITS.notes} rows={2} className={input} />
        </label>
      </section>

      <section className={`${card} sticky bottom-0 border-amber-200 bg-amber-50/95 max-sm:py-2`} aria-label="Totals">
        {t && (
          <p className="text-sm sm:hidden" data-testid="totals-compact">
            Price <span className="font-semibold">{money(t.priceCents, symbol)}</span> · per part {money(t.perPartCents, symbol)} · cost {money(t.costCents, symbol)}
          </p>
        )}
        {t ? (
          <dl className="hidden grid-cols-2 sm:grid gap-x-4 gap-y-1 text-sm sm:grid-cols-4">
            <dt className="text-stone-600">Machine cost</dt>
            <dd data-testid="machine-cost" className="font-medium">{money(t.machineCents, symbol)}</dd>
            <dt className="text-stone-600">Material cost</dt>
            <dd data-testid="material-cost" className="font-medium">{money(t.materialCents, symbol)}</dd>
            <dt className="text-stone-600">Total cost</dt>
            <dd data-testid="total-cost" className="font-medium">{money(t.costCents, symbol)}</dd>
            <dt className="text-stone-600">Price</dt>
            <dd data-testid="price" className="text-base font-semibold">{money(t.priceCents, symbol)}</dd>
            <dt className="text-stone-600">Per part</dt>
            <dd data-testid="per-part" className="font-semibold">{money(t.perPartCents, symbol)}</dd>
            <dt className="text-stone-600">Profit</dt>
            <dd className="font-medium">{money(t.profitCents, symbol)}</dd>
          </dl>
        ) : (
          <p className="text-sm text-stone-600">Enter a quantity to see totals.</p>
        )}
        {errors.length > 0 && (
          <ul role="alert" className="mt-3 list-disc pl-5 text-sm text-red-700">
            {errors.map((e) => (
              <li key={e}>{e}</li>
            ))}
          </ul>
        )}
        <div className="mt-3 flex gap-2 max-sm:mt-2">
          <button className={btn} disabled={pending}>
            {pending ? "Saving…" : "Save quote"}
          </button>
          <Link href={id ? `/quotes/${id}` : "/"} className={btnGhost}>
            Cancel
          </Link>
        </div>
      </section>
    </form>
  );
}
