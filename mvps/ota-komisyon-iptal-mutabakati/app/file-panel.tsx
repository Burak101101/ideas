"use client";
import { FIELDS, missingRequired, type Mapping, type Role } from "@/lib/mapping";
import type { Table } from "@/lib/csv";

export type Loaded = { name: string; table: Table; mapping: Mapping };

const TITLE: Record<Role, string> = { invoice: "Commission invoice", pms: "Reservation export (PMS)" };
const HELP: Record<Role, string> = {
  invoice: "The monthly commission statement from the booking site, saved as CSV.",
  pms: "All reservations for the same period from your property system, including cancelled and no-show ones.",
};

export default function FilePanel(props: {
  role: Role;
  loaded: Loaded | null;
  error: string | null;
  onFile: (f: File) => void;
  onMap: (key: string, header: string) => void;
}) {
  const { role, loaded, error } = props;
  const missing = loaded ? missingRequired(role, loaded.mapping) : [];
  return (
    <section className="card space-y-3" aria-label={TITLE[role]} data-testid={`panel-${role}`}>
      <div>
        <h2 className="font-semibold">{TITLE[role]}</h2>
        <p className="text-xs text-ink/60">{HELP[role]}</p>
      </div>
      <label className="block">
        <span className="label">{role === "invoice" ? "Invoice CSV file" : "PMS CSV file"}</span>
        <input
          type="file"
          accept=".csv,.txt,text/csv"
          className="block w-full text-sm file:mr-3 file:rounded file:border file:border-line file:bg-paper file:px-3 file:py-1"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) props.onFile(f); e.target.value = ""; }}
        />
      </label>
      {error && <p role="alert" className="text-sm text-brick">{error}</p>}
      {loaded && (
        <>
          <p className="text-sm" data-testid={`loaded-${role}`}>
            <span className="font-medium">{loaded.name}</span> · {loaded.table.rows.length} rows
          </p>
          <fieldset className="grid gap-2 sm:grid-cols-2">
            <legend className="label mb-2">{role === "invoice" ? "Invoice columns" : "PMS columns"}</legend>
            {FIELDS[role].map((f) => (
              <label key={f.key} className="block">
                <span className="text-xs text-ink/80">{f.label}{f.required ? " *" : ""}</span>
                <select className="field" aria-label={f.label} value={loaded.mapping[f.key] ?? ""} onChange={(e) => props.onMap(f.key, e.target.value)}>
                  <option value="">— not in file —</option>
                  {loaded.table.headers.map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            ))}
          </fieldset>
          {missing.length > 0 && (
            <p className="text-sm text-amber" data-testid={`missing-${role}`}>Choose a column for: {missing.join(", ")}</p>
          )}
          <p className="text-xs text-ink/60">
            {role === "invoice"
              ? "Nights are taken from the Nights column, or counted from check-in and check-out."
              : "Status values containing “cancel” or “no-show” are treated as cancelled / no-show. The fee column is optional: commission is allowed only on a fee you actually collected."}
          </p>
        </>
      )}
    </section>
  );
}
