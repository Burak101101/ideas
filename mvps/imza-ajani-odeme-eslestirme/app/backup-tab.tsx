"use client";

import { useRef } from "react";
import { emptyLedger } from "@/lib/ledger";
import { exportJson, parseImport } from "@/lib/storage";
import type { TabProps } from "./matcher";
import { btnDanger, btnGhost, card, label, plural, download } from "./ui";

export default function BackupTab({ ledger, setLedger, today, notify }: TabProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const empty = ledger.jobs.length === 0 && ledger.payments.length === 0;

  async function onImport(f: File | undefined) {
    if (!f) return;
    const r = parseImport(await f.text());
    if (fileRef.current) fileRef.current.value = "";
    if (r.error) {
      notify({ kind: "error", text: r.error });
      return;
    }
    if (!empty && !window.confirm("Replace everything in this browser with the backup?")) return;
    setLedger(r.ledger);
    notify({ kind: "ok", text: `Imported ${plural(r.ledger.jobs.length, "job")} and ${plural(r.ledger.payments.length, "payment")}.` });
  }

  return (
    <section aria-labelledby="bk-h" className={card}>
      <h2 id="bk-h" className="text-lg font-semibold">
        Backup and move
      </h2>
      <p className="mt-1 text-sm text-ink/70">
        Your data lives only in this browser. Export a backup now and then, or to move to another computer. Currently{" "}
        {plural(ledger.jobs.length, "job")}, {plural(ledger.payments.length, "payment")}.
      </p>
      <div className="mt-4 flex flex-wrap items-end gap-3">
        <button
          className={btnGhost}
          disabled={empty}
          onClick={() => download(`signing-fees-${today || "backup"}.json`, exportJson(ledger), "application/json")}
        >
          Export JSON
        </button>
        <div>
          <label className={label} htmlFor="import-json">
            Import JSON
          </label>
          <input
            id="import-json"
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            className="mt-1 block w-full min-w-0 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-teal/10 file:px-3 file:py-2 file:text-teal"
            onChange={(e) => onImport(e.target.files?.[0])}
          />
        </div>
        <button
          className={btnDanger}
          disabled={empty}
          onClick={() => {
            if (window.confirm("Delete all jobs, payments and matches from this browser? This can't be undone.")) {
              setLedger(emptyLedger());
              notify({ kind: "ok", text: "All data cleared." });
            }
          }}
        >
          Clear all data
        </button>
      </div>
    </section>
  );
}
