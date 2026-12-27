"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { compute, isBlank, previousStatement } from "@/lib/calc";
import { deadline, formatDate } from "@/lib/dates";
import { deleteStatement, editLines, leaseFor, newLine, patchStatement } from "@/lib/state";
import { update, useStore } from "@/lib/store";
import type { Statement } from "@/lib/types";
import { DeadlineTag, DeleteButton, Field, Missing, useToday } from "../../ui";
import { Letter } from "./letter";
import { Lines } from "./lines";
import { Outcome } from "./outcome";
import { TermsUsed } from "./terms";

export default function StatementPage() {
  const { id } = useParams<{ id: string }>();
  const state = useStore();
  const today = useToday();
  const router = useRouter();
  if (!state || !today) return <p className="text-soft">Loading…</p>;
  const st = state.statements.find((s) => s.id === id);
  const current = st && state.leases.find((l) => l.id === st.leaseId);
  if (!st || !current) return <Missing what="statement" />;

  const lease = leaseFor(current, st);
  const set = (key: keyof Statement) => (v: string) => update((s) => patchStatement(s, id, { [key]: v }));
  const r = compute(lease, st, state.statements);
  const d = deadline(lease, st, today);
  const prev = previousStatement(st, state.statements);
  const canCopy = prev && st.lines.every(isBlank) && prev.lines.some((l) => l.name.trim());
  const yearBad = st.year.trim() && !/^(19|20)\d{2}$/.test(st.year.trim());

  return (
    <>
      <div className="print:hidden">
        <p className="text-sm"><Link className="link" href="/">All leases</Link> / <Link className="link break-words" href={`/lease/${lease.id}`}>{lease.name.trim() || "Unnamed lease"}</Link></p>
        <h1 className="mt-2 text-2xl font-bold">{st.year.trim() || "New"} CAM statement</h1>
        <div className="mt-2 flex flex-wrap items-center gap-3" data-testid="deadline">
          <DeadlineTag d={d} />
          {d.due && <span className="text-sm">Dispute by <strong>{formatDate(d.due)}</strong></span>}
        </div>

        <section className="card mt-5">
          <h2 className="text-lg font-semibold">From the statement</h2>
          <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Field label="Year covered" numeric value={st.year} onChange={set("year")} error={yearBad ? "Enter a four-digit year." : null} />
            <Field label="Date you received it" type="date" value={st.received} onChange={set("received")} error={st.received > today ? "This date is in the future." : null} />
            <Field label="Your share as billed ($)" numeric value={st.claimed} onChange={set("claimed")} hint="Your total for the year, before estimates are subtracted." />
            <Field label="Your percentage on the statement (%)" numeric value={st.statedPct} onChange={set("statedPct")} hint="Optional." />
            <Field label="Monthly estimates already paid ($)" numeric value={st.estimatesPaid} onChange={set("estimatesPaid")} hint="Optional. Yearly total; used for the balance due." />
            <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_7rem] gap-x-2">
              <Field label="Time you were a tenant" numeric value={st.occupied} onChange={set("occupied")} error={r.period.error} />
              <select className="field mt-7 self-start" aria-label="Unit for the time you were a tenant" value={st.occupiedUnit} onChange={(e) => set("occupiedUnit")(e.target.value)}>
                <option value="">months</option>
                <option value="days">days</option>
              </select>
              <p className="col-span-2 mt-1 text-xs text-soft">Only if you moved in or out that year. The costs below must still be full-year totals.</p>
            </div>
            {lease.capPct.trim() && (
              <Field label="Last year's controllable total ($)" numeric value={st.priorControllable} onChange={set("priorControllable")}
                hint={r.prior?.source === "last-year" ? `Empty: using your ${prev!.year.trim()} statement.` : "Building total, without excluded costs."} />
            )}
          </div>
        </section>

        <TermsUsed current={current} st={st} />

        {canCopy && (
          <p className="mt-5">
            <button className="btn" onClick={() => update((s) => editLines(s, id, () => prev.lines.filter((l) => l.name.trim()).map((l) => newLine({ name: l.name, controllable: l.controllable, excluded: l.excluded }))))}>
              Copy cost names from {prev.year.trim()}
            </button>
          </p>
        )}
        <Lines st={st} r={r} hasCap={Boolean(lease.capPct.trim())} />
        <Outcome r={r} leaseId={lease.id} year={st.year.trim() || "the year"} />
      </div>
      <Letter lease={lease} st={st} r={r} today={today} />
      <div className="mt-6 print:hidden">
        <DeleteButton label="Delete this statement" warning="Delete this statement?" onDelete={() => { router.push(`/lease/${lease.id}`); update((s) => deleteStatement(s, id)); }} />
      </div>
    </>
  );
}
