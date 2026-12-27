"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { compute, leaseShare } from "@/lib/calc";
import { deadline, formatDate, localToday } from "@/lib/dates";
import { formatMoney, formatPercent } from "@/lib/parse";
import { sampleState } from "@/lib/sample";
import { merge, newLease, sanitize } from "@/lib/state";
import { update, useStore } from "@/lib/store";
import type { State } from "@/lib/types";
import { DeadlineTag, useToday } from "./ui";

export default function Home() {
  const state = useStore();
  const today = useToday();
  const router = useRouter();
  if (!state || !today) return <p className="text-soft">Loading…</p>;

  const addLease = () => {
    const l = newLease();
    update((s) => ({ ...s, leases: [...s.leases, l] }));
    router.push(`/lease/${l.id}`);
  };

  if (!state.leases.length)
    return (
      <div className="max-w-2xl">
        <h1 className="text-2xl font-bold">Check your landlord&apos;s yearly CAM statement before you pay it</h1>
        <p className="mt-3">Enter your lease terms once. Each year, type in the statement and see excluded costs, a wrong share, increases above your cap, and how many days you have left to dispute.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button className="btn btn-main" onClick={addLease}>Add your lease</button>
          <button className="btn" onClick={() => update((s) => merge(s, sampleState(today)))}>Try with sample data</button>
        </div>
        <Backup state={state} />
      </div>
    );

  const rows = state.statements
    .map((st) => {
      const lease = state.leases.find((l) => l.id === st.leaseId)!;
      return { st, lease, d: deadline(lease, st, today), r: compute(lease, st, state.statements) };
    })
    .sort((a, b) => Number(a.d.level === "sent") - Number(b.d.level === "sent") || (a.d.due ?? "9999").localeCompare(b.d.due ?? "9999"));

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Statements</h1>
        <button className="btn btn-main" onClick={addLease}>Add a lease</button>
      </div>
      {rows.length ? (
        <ul className="mt-4 space-y-3">
          {rows.map(({ st, lease, d, r }) => (
            <li key={st.id} data-testid="statement-row" className={`card border-l-4 ${d.level === "late" ? "border-l-late" : d.level === "soon" ? "border-l-soon" : "border-l-line"}`}>
              <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
                <div className="min-w-0">
                  <Link href={`/statement/${st.id}`} className="link font-semibold break-words">{lease.name.trim() || "Unnamed lease"}, {st.year.trim() || "year not set"}</Link>
                  <p className="mt-1 text-sm text-soft">{d.due ? `Dispute by ${formatDate(d.due)}` : "No deadline yet"}</p>
                </div>
                <div className="sm:text-right">
                  <DeadlineTag d={d} />
                  <p className="mt-1 text-sm tabular-nums">
                    {r.diff === null ? "Not finished" : r.over > 0 ? <>Possible overcharge <strong>{formatMoney(r.over)}</strong></> : r.askPeriod ? "Low bill: check the period" : "No overcharge found"}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="card mt-4">No statements yet. Open a lease below and add the one you received.</p>
      )}

      <h2 className="mt-8 text-xl font-bold">Leases</h2>
      <ul className="mt-3 grid gap-3 sm:grid-cols-2">
        {state.leases.map((l) => {
          const s = leaseShare(l);
          return (
            <li key={l.id} className="card min-w-0">
              <Link href={`/lease/${l.id}`} className="link font-semibold break-words">{l.name.trim() || "Unnamed lease"}</Link>
              <p className="mt-1 text-sm text-soft">{s.pct === null ? s.error : `Your share: ${formatPercent(s.pct)}`}</p>
            </li>
          );
        })}
      </ul>
      <Backup state={state} />
    </>
  );
}

function Backup({ state }: { state: State }) {
  const file = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState("");
  const save = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(state, null, 2)], { type: "application/json" }));
    const a = Object.assign(document.createElement("a"), { href: url, download: `commons-check-${localToday()}.json` });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };
  const load = async (f: File) => {
    let incoming: State | null = null;
    try {
      incoming = sanitize(JSON.parse(await f.text()));
    } catch {}
    if (!incoming) return setMsg("This file is not a Commons Check backup. Nothing was changed.");
    update((s) => merge(s, incoming));
    setMsg(`Restored ${incoming.leases.length} lease(s) and ${incoming.statements.length} statement(s).`);
  };
  return (
    <section className="mt-10 border-t border-line pt-4 text-sm">
      <h2 className="font-semibold">Backup</h2>
      <p className="mt-1 text-soft">Your data is lost if you clear this browser. Restoring a backup replaces leases and statements that are also in the file and keeps the rest.</p>
      <div className="mt-2 flex flex-wrap gap-3">
        {state.leases.length > 0 && <button className="btn" onClick={save}>Download backup</button>}
        <button className="btn" onClick={() => file.current?.click()}>Restore from backup</button>
        <input ref={file} type="file" accept=".json,application/json" className="hidden" aria-label="Backup file" onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f) void load(f);
        }} />
      </div>
      <p role="status" className="mt-2">{msg}</p>
    </section>
  );
}
