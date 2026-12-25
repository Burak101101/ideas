"use client";
import { duplicateColumns, FIELDS, missingRequired, type Mapping, type Role } from "@/lib/mapping";
import { repeatedRows, type Encoding, type Table } from "@/lib/csv";
import { parseAmount, parseDate, type DateOrder, type Status, type StatusValue } from "@/lib/parse";
import type { readingNotes } from "@/lib/reconcile";

export type Loaded = {
  name: string;
  encoding: Encoding;
  records: string[][]; // the whole file, including lines above the header
  headerRow: number;
  table: Table;
  mapping: Mapping;
  chosen: Mapping; // only the fields the user set by hand
  dateChoice: DateOrder | null; // day/month order set by hand; null = taken from the file
};
type Notes = ReturnType<typeof readingNotes>;

const longDate = (raw: string) =>
  new Date((parseDate(raw) ?? 0) * 86_400_000).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** How the file was read, where that could change the result. */
function noteTexts(role: Role, l: Loaded, n: Notes): string[] {
  const rows = (k: number) => `${k} row${k === 1 ? "" : "s"}`;
  const out: string[] = [];
  if (l.encoding === "windows-1254")
    out.push("This file was not saved as UTF-8, so it was read as Turkish / Western Windows text. If letters look wrong, save it again as “CSV UTF-8”.");
  for (const h of l.table.repeated) out.push(`“${h}” appears more than once in this file. Later columns are numbered; check that the right one is chosen.`);
  if (l.mapping.id && n.skipped > 0) out.push(`${rows(n.skipped)} without a reservation number (such as a total) ${n.skipped === 1 ? "was" : "were"} skipped.`);
  const same = role === "pms" ? repeatedRows(l.table.rows) : 0;
  if (same > 0) out.push(`${rows(same)} ${same === 1 ? "is an exact copy" : "are exact copies"} of another row and ${same === 1 ? "is" : "are"} counted as extra rooms. If the export repeated them by mistake, remove them, or overcharges may be missed.`);
  if (n.ambiguous) out.push(`“${n.ambiguous}” is read as ${parseAmount(n.ambiguous)}. If it should have three decimals, save the file with two decimals instead.`);
  if (n.dates.ambiguous) out.push(`“${n.dates.ambiguous}” is read as ${longDate(n.dates.ambiguous)}. If the file puts the month first, change “Date order” above.`);
  if (role === "invoice") {
    const { flipped, credits } = n.commission;
    if (flipped) out.push("Most commissions in this file are negative, so a minus is read as a charge. If this is a credit note, its lines are not overcharges.");
    if (credits > 0) out.push(`${rows(credits)} ${credits === 1 ? "is" : "are"} read as a credit (commission given back to you).`);
  }
  if (l.mapping.id && n.noNights > 0) {
    const m = l.mapping;
    out.push(m.nights || (m.checkIn && m.checkOut)
      ? `Nights could not be read for ${rows(n.noNights)}, so length of stay is not checked there. Dates like 2026-11-01, 01.11.2026 or 1 Nov 2026 work.`
      : `Length of stay is not checked: choose the nights column or both date columns of ${role === "invoice" ? "the invoice" : "the PMS file"}.`);
  }
  return out;
}

const TITLE: Record<Role, string> = { invoice: "Commission invoice", pms: "Reservation export (PMS)" };
const HELP: Record<Role, string> = {
  invoice: "The monthly commission statement from the booking site, saved as CSV.",
  pms: "All reservations for the same period from your property system, including cancelled and no-show ones.",
};

export default function FilePanel(props: {
  role: Role;
  loaded: Loaded | null;
  error: string | null;
  notes: Notes | null;
  onHeaderRow: (row: number) => void;
  onDateOrder: (order: DateOrder) => void;
  onFile: (f: File) => void;
  onMap: (key: string, header: string) => void;
  statuses?: StatusValue[];
  onStatus?: (key: string, status: Status | "") => void;
}) {
  const { role, loaded, error, statuses } = props;
  const missing = loaded ? missingRequired(role, loaded.mapping) : [];
  const dups = loaded ? duplicateColumns(role, loaded.mapping) : [];
  const notes = loaded && props.notes ? noteTexts(role, loaded, props.notes) : [];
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
          accept=".csv,.txt,text/csv,.pdf,.xls,.xlsx"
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
          <label className="block">
            <span className="text-xs text-ink/80">Header row (lines above it are ignored)</span>
            <select className="field" aria-label="Header row" value={loaded.headerRow} onChange={(e) => props.onHeaderRow(Number(e.target.value))}>
              {loaded.records.slice(0, Math.max(loaded.headerRow + 1, Math.min(20, loaded.records.length - 1))).map((r, i) => (
                <option key={i} value={i}>{i + 1}: {r.filter(Boolean).join(" · ").slice(0, 80)}</option>
              ))}
            </select>
          </label>
          <fieldset className="grid gap-2 sm:grid-cols-2">
            <legend className="label mb-2">{role === "invoice" ? "Invoice columns" : "PMS columns"}</legend>
            {FIELDS[role].map((f) => (
              <label key={f.key} className="block">
                <span className="text-xs text-ink/80">{f.label}{f.required ? " *" : ""}</span>
                <select className="field" aria-label={f.label} value={loaded.mapping[f.key] ?? ""} onChange={(e) => props.onMap(f.key, e.target.value)}>
                  <option value="">— not in file —</option>
                  {loaded.table.headers.filter(Boolean).map((h) => <option key={h} value={h}>{h}</option>)}
                </select>
              </label>
            ))}
          </fieldset>
          {props.notes?.dates.numeric && (
            <label className="block">
              <span className="text-xs text-ink/80">Date order</span>
              <select className="field" aria-label="Date order" value={props.notes.dates.order ?? "dmy"} onChange={(e) => props.onDateOrder(e.target.value as DateOrder)}>
                <option value="dmy">Day first (31/12/2026)</option>
                <option value="mdy">Month first (12/31/2026)</option>
              </select>
            </label>
          )}
          {missing.length > 0 && (
            <p className="text-sm text-amber" data-testid={`missing-${role}`}>Choose a column for: {missing.join(", ")}</p>
          )}
          {notes.length > 0 && (
            <ul className="list-disc space-y-1 pl-4 text-xs text-amber" data-testid={`notes-${role}`}>
              {notes.map((t) => <li key={t}>{t}</li>)}
            </ul>
          )}
          {dups.map(([col, labels]) => (
            <p key={col} role="alert" className="text-sm text-brick" data-testid={`duplicate-${role}`}>
              “{col}” is chosen for both {labels.join(" and ")}. Each field needs its own column.
            </p>
          ))}
          {statuses && statuses.length > 0 && (
            <fieldset className="space-y-2" data-testid="status-values">
              <legend className="label mb-1">Status values in this file</legend>
              <p className="text-xs text-ink/60">Check what each value means. Change any that are read wrongly — your choice is remembered.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                {statuses.slice(0, 40).map((s) => (
                  <label key={s.key} className="flex items-center gap-2 text-sm">
                    <span className="min-w-0 flex-1 truncate" title={s.value}>
                      {s.value || <em className="text-ink/50">(empty)</em>} <span className="text-xs text-ink/50">×{s.count}</span>
                    </span>
                    <select className="field w-32" aria-label={`Meaning of status ${s.value || "(empty)"}`} value={s.status}
                      onChange={(e) => props.onStatus?.(s.key, e.target.value as Status)}>
                      <option value="active">stayed</option>
                      <option value="cancelled">cancelled</option>
                      <option value="noshow">no-show</option>
                    </select>
                  </label>
                ))}
              </div>
              {statuses.length > 40 && <p className="text-xs text-ink/60">Showing the first 40 of {statuses.length} values.</p>}
            </fieldset>
          )}
          <p className="text-xs text-ink/60">
            {role === "invoice"
              ? "Nights are taken from the Nights column, or counted from check-in and check-out. Rows with the same reservation number (rooms, credits) are added up."
              : "Rows with the same reservation number (one per room) are added up. The fee column is optional: commission is allowed only on a fee you actually collected."}
          </p>
        </>
      )}
    </section>
  );
}
