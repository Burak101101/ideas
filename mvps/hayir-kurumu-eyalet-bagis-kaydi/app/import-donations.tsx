"use client";
import { useState } from "react";
import { COLUMN_ROLES, detectColumns, parseDonations, readHeader, type ColumnRole, type Columns, type RowError } from "@/lib/csv";
import { formatDate } from "@/lib/dates";
import type { AppState } from "@/lib/types";
import type { Update } from "./page";
import { btn, btnGhost, card, h2, input, label } from "./ui";

const ROLE_LABEL: Record<ColumnRole, string> = { date: "Date column", amount: "Amount column", state: "Donor state column" };
const MAX_BYTES = 20 * 1024 * 1024;

type Pending = { name: string; text: string; header: string[]; columns: Columns };

export function ImportDonations({ state, update }: { state: AppState; update: Update; today: string }) {
  const [pending, setPending] = useState<Pending | null>(null);
  const [message, setMessage] = useState("");
  const [fatal, setFatal] = useState("");
  const [errors, setErrors] = useState<RowError[]>([]);

  function load(name: string, text: string) {
    setMessage(""); setErrors([]); setFatal("");
    const header = readHeader(text);
    if (header.length < 3) {
      setPending(null);
      setFatal("Could not read a header row with at least three columns (date, amount, donor state).");
      return;
    }
    setPending({ name, text, header, columns: detectColumns(header) });
  }

  async function onFile(f: File | undefined) {
    if (!f) return;
    if (f.size > MAX_BYTES) { setPending(null); setFatal("The file is larger than 20 MB."); return; }
    load(f.name, await f.text());
  }

  async function loadExample() {
    const res = await fetch("/example-donations.csv");
    load("example-donations.csv", await res.text());
  }

  function confirm() {
    if (!pending) return;
    const r = parseDonations(pending.text, pending.columns);
    if (r.fatal) { setFatal(r.fatal); return; }
    setFatal("");
    update((s) => ({ ...s, donations: r.donations, sourceFile: pending.name }));
    setErrors(r.errors);
    setMessage(`Imported ${r.donations.length} donations from ${pending.name}` + (r.errors.length ? ` — ${r.errors.length} rows skipped.` : "."));
    setPending(null);
  }

  const dates = state.donations.map((d) => d.date).sort();

  return (
    <section aria-labelledby="import-h" className="space-y-3">
      <h2 id="import-h" className={h2}>1. Import donations</h2>
      <div className={`${card} space-y-4`}>
        <p className="text-sm text-ink/80">
          Export your donations as CSV from your donation platform or CRM. It needs a date, an amount (in USD) and the donor&apos;s state.
          A new import replaces the previous one.
        </p>
        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="csv" className={label}>Donations CSV file</label>
            <input id="csv" type="file" accept=".csv,text/csv,text/plain" className="mt-1 block text-sm" onChange={(e) => { onFile(e.target.files?.[0]); e.target.value = ""; }} />
          </div>
          <button type="button" className={btnGhost} onClick={loadExample}>Try the example file</button>
        </div>

        {pending && (
          <form aria-label="Column mapping" className="space-y-3 rounded-lg bg-paper p-3" onSubmit={(e) => { e.preventDefault(); confirm(); }}>
            <p className="text-sm">Match the columns of <strong className="break-all">{pending.name}</strong>:</p>
            <div className="grid gap-3 sm:grid-cols-3">
              {COLUMN_ROLES.map((role) => (
                <div key={role}>
                  <label htmlFor={`map-${role}`} className={label}>{ROLE_LABEL[role]}</label>
                  <select
                    id={`map-${role}`}
                    className={`${input} mt-1`}
                    value={pending.columns[role]}
                    onChange={(e) => setPending({ ...pending, columns: { ...pending.columns, [role]: Number(e.target.value) } })}
                  >
                    <option value={-1}>— choose —</option>
                    {pending.header.map((h, i) => <option key={i} value={i}>{h || `(column ${i + 1})`}</option>)}
                  </select>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <button type="submit" className={btn}>Import donations</button>
              <button type="button" className={btnGhost} onClick={() => setPending(null)}>Cancel</button>
            </div>
          </form>
        )}

        {fatal && <p role="alert" className="text-sm text-clay">{fatal}</p>}
        <div role="status" className="text-sm">
          {message && <p className="font-medium text-forest">{message}</p>}
        </div>
        {errors.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer">Skipped rows ({errors.length})</summary>
            <ul className="mt-2 max-h-48 list-disc overflow-auto pl-5 text-ink/80">
              {errors.slice(0, 200).map((e, i) => <li key={i}>Line {e.line}: {e.message}</li>)}
              {errors.length > 200 && <li>…and {errors.length - 200} more</li>}
            </ul>
          </details>
        )}
        {state.donations.length > 0 && !message && (
          <p className="text-sm text-ink/70">
            Loaded: {state.donations.length} donations from <span className="break-all">{state.sourceFile || "an earlier import"}</span>
            {dates.length > 0 && <> ({formatDate(dates[0])} – {formatDate(dates[dates.length - 1])})</>}.
          </p>
        )}
      </div>
    </section>
  );
}
