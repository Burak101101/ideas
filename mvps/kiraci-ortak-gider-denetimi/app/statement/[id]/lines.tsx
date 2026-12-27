"use client";
import { useState } from "react";
import { type Result, isBlank } from "@/lib/calc";
import { formatMoney, parsePastedLines } from "@/lib/parse";
import { editLines, newLine, patchLine } from "@/lib/state";
import { update } from "@/lib/store";
import type { Line, Statement, Tri } from "@/lib/types";

export function Lines({ st, r, hasCap }: { st: Statement; r: Result; hasCap: boolean }) {
  const [paste, setPaste] = useState<string | null>(null);
  const [msg, setMsg] = useState("");
  const results = new Map(r.lines.map((l) => [l.id, l]));
  const set = (line: string, patch: Partial<Line>) => update((s) => patchLine(s, st.id, line, patch));

  const addPasted = () => {
    const { lines, skipped, unclear, several } = parsePastedLines(paste ?? "");
    if (lines.length) update((s) => editLines(s, st.id, (old) => [...old.filter((l) => !isBlank(l)), ...lines.map((l) => newLine(l))]));
    setMsg([
      `Added ${lines.length} line(s).`,
      skipped.length && `Skipped: ${skipped.map((x) => `“${x.slice(0, 60)}”`).join(", ")}.`,
      unclear.length && `Not added: ${unclear.length} row(s) where the building total is unclear. They are still in the box; leave one amount in each, then add them again.`,
      several && "Some rows had several amounts; the first was taken as the building total, so check them.",
    ].filter(Boolean).join(" "));
    if (unclear.length) setPaste(unclear.join("\n"));
    else if (lines.length) setPaste(null);
  };

  return (
    <section className="card mt-5">
      <h2 className="text-lg font-semibold">Building costs listed</h2>
      <p className="mt-1 text-sm text-soft">
        Enter the total for the whole building, not your part.
        {hasCap && " Controllable means the cost counts toward your cap; taxes, insurance, utilities and snow start unticked, so check them against your lease."}
      </p>
      <ul className="mt-3 divide-y divide-line">
        {st.lines.map((l, i) => {
          const x = results.get(l.id);
          const n = i + 1;
          return (
            <li key={l.id} data-testid="line" className="py-3">
              <div className="grid grid-cols-2 items-center gap-2 sm:grid-cols-[minmax(0,1fr)_9rem_auto_10rem_auto]">
                <input className="field col-span-2 sm:col-span-1" aria-label={`Cost ${n} name`} placeholder="Cost name" maxLength={300} value={l.name} onChange={(e) => set(l.id, { name: e.target.value })} />
                <input className="field text-right tabular-nums" aria-label={`Cost ${n} building total`} placeholder="Building total" inputMode="decimal" maxLength={40}
                  aria-invalid={Boolean(x?.error && l.amount.trim())} value={l.amount} onChange={(e) => set(l.id, { amount: e.target.value })} />
                <label className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" aria-label={`Cost ${n} controllable`} className="size-4 accent-plum" checked={x ? x.controllable : l.controllable !== "no"} onChange={(e) => set(l.id, { controllable: e.target.checked ? "yes" : "no" })} />
                  Controllable
                </label>
                <select className="field" aria-label={`Cost ${n} lease check`} value={l.excluded} onChange={(e) => set(l.id, { excluded: e.target.value as Tri })}>
                  <option value="auto">Match to lease</option>
                  <option value="yes">Excluded</option>
                  <option value="no">Allowed</option>
                </select>
                <button type="button" className="btn justify-self-start" aria-label={`Remove cost ${n}`} onClick={() => update((s) => editLines(s, st.id, (ls) => ls.filter((y) => y.id !== l.id)))}>Remove</button>
              </div>
              {x && (
                <p className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                  {x.share !== null && <span className="text-soft tabular-nums">Your share {formatMoney(x.share)}</span>}
                  {x.excluded && <strong className="text-late">Excluded cost{x.matched && `: “${x.matched}”`}</strong>}
                  {x.inCapOverrun && <strong className="text-late">Counts toward the cap overrun</strong>}
                  {x.similar && <span className="text-soon">Similar to your exclusion “{x.similar}”. Set it to Excluded if it is the same cost.</span>}
                </p>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-3 flex flex-wrap gap-3">
        <button className="btn" onClick={() => update((s) => editLines(s, st.id, (ls) => [...ls, newLine()]))}>Add a cost</button>
        <button className="btn" aria-expanded={paste !== null} onClick={() => { setPaste(paste === null ? "" : null); setMsg(""); }}>Paste several</button>
      </div>
      {paste !== null && (
        <div className="mt-3">
          <label className="text-sm font-medium" htmlFor="paste">One cost per line: name, then building total</label>
          <textarea id="paste" rows={6} className="field mt-1" value={paste} placeholder={"Landscaping  18,000\nSecurity  24,000"} onChange={(e) => setPaste(e.target.value)} />
          <button className="btn mt-2" disabled={!paste.trim()} onClick={addPasted}>Add these costs</button>
        </div>
      )}
      <p role="status" className="mt-2 text-sm break-words">{msg}</p>
    </section>
  );
}
