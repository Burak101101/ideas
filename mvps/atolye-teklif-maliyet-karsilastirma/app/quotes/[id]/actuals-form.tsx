"use client";

import { useEffect, useState } from "react";
import { ActionForm } from "@/app/components/action-form";
import { saveActuals } from "@/app/actions";
import { parseDecimal, parseMoneyCents } from "@/lib/parse";
import { hours, money, pct } from "@/lib/format";
import { variancePct } from "@/lib/calc";
import { btn, input, td, th } from "@/app/ui";

type Op = { id: number; label: string; estHours: number; actual: string };
type Mat = { id: number; label: string; estCents: number; actual: string };

function Variance({ v }: { v: number | null }) {
  if (v === null) return <span className="text-stone-400">—</span>;
  const cls = v > 0.05 ? "text-rose-700" : v < -0.05 ? "text-emerald-700" : "text-stone-700";
  return <span className={`font-medium ${cls}`}>{pct(v)}</span>;
}

export function ActualsForm({ quoteId, ops, mats, symbol }: { quoteId: number; ops: Op[]; mats: Mat[]; symbol: string }) {
  const [opVals, setOpVals] = useState(() => Object.fromEntries(ops.map((o) => [o.id, o.actual])));
  const [matVals, setMatVals] = useState(() => Object.fromEntries(mats.map((m) => [m.id, m.actual])));
  // When the stored actuals change on the server (saved or cleared), show what is stored.
  const stored = [...ops.map((o) => o.actual), ...mats.map((m) => m.actual)].join("|");
  useEffect(() => {
    setOpVals(Object.fromEntries(ops.map((o) => [o.id, o.actual])));
    setMatVals(Object.fromEntries(mats.map((m) => [m.id, m.actual])));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stored]);
  return (
    <ActionForm action={saveActuals} label="Actuals" className="space-y-3">
      {(_v, pending) => (
        <>
          <input type="hidden" name="id" value={quoteId} />
          {ops.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px]">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className={th}>Operation</th>
                    <th className={th}>Quoted</th>
                    <th className={th}>Actual hours</th>
                    <th className={th}>Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {ops.map((o, i) => {
                    const a = parseDecimal(opVals[o.id]);
                    return (
                      <tr key={o.id} className="border-b border-stone-100">
                        <td className={td}>{o.label}</td>
                        <td className={td}>{hours(o.estHours)}</td>
                        <td className={td}>
                          <input
                            name={`op_${o.id}`}
                            value={opVals[o.id]}
                            onChange={(e) => setOpVals((p) => ({ ...p, [o.id]: e.target.value }))}
                            aria-label={`Actual hours ${i + 1}`}
                            inputMode="decimal"
                            className={`${input} w-24`}
                          />
                        </td>
                        <td className={td} data-testid={`op-variance-${i + 1}`}>
                          <Variance v={a === null ? null : variancePct(o.estHours, a)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          {mats.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[480px]">
                <thead>
                  <tr className="border-b border-stone-200">
                    <th className={th}>Material</th>
                    <th className={th}>Quoted</th>
                    <th className={th}>Actual cost ({symbol})</th>
                    <th className={th}>Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {mats.map((m, i) => {
                    const a = parseMoneyCents(matVals[m.id]);
                    return (
                      <tr key={m.id} className="border-b border-stone-100">
                        <td className={td}>{m.label}</td>
                        <td className={td}>{money(m.estCents, symbol)}</td>
                        <td className={td}>
                          <input
                            name={`mat_${m.id}`}
                            value={matVals[m.id]}
                            onChange={(e) => setMatVals((p) => ({ ...p, [m.id]: e.target.value }))}
                            aria-label={`Actual material cost ${i + 1}`}
                            inputMode="decimal"
                            className={`${input} w-28`}
                          />
                        </td>
                        <td className={td}>
                          <Variance v={a === null ? null : variancePct(m.estCents, a)} />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <button className={btn} disabled={pending}>
            {pending ? "Saving…" : "Save actuals"}
          </button>
        </>
      )}
    </ActionForm>
  );
}
