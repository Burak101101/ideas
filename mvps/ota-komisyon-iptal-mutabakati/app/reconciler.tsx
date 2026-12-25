"use client";
import { useEffect, useMemo, useState } from "react";
import FilePanel, { type Loaded } from "./file-panel";
import { downloadText } from "./download";
import { decodeCsv, notCsvReason, parseRecords, toCsv, toTable, type Encoding } from "@/lib/csv";
import { applyMapping, bestIdColumns, findHeaderRow, guessMapping, idOverlap, loadMapping, missingRequired, saveMapping, type Role } from "@/lib/mapping";
import { distinctStatuses, parseAmount, parseOverrides, type DateOrder, type Status, type StatusOverrides } from "@/lib/parse";
import {
  CATEGORY_LABEL, disputeRows, disputeText, readingNotes, reasonText, reconcile, summarize, toInvoiceLines, toPmsLines, totalOverpaid,
  type Category, type ResultRow,
} from "@/lib/reconcile";
import { MARK_LABEL, MARKS, markOf, markTotals, parseMarks, restoreMarks, setMarks, updateStored, type Mark, type Marks } from "@/lib/marks";
import { CATEGORY_ORDER, nextSort, viewRows, type Sort, type SortKey } from "@/lib/view";
import { SAMPLE_INVOICE, SAMPLE_PMS } from "@/lib/sample";

const RATE_KEY = "ota-recon:contract-rate";
const CUR_KEY = "ota-recon:currency";
const STATUS_KEY = "ota-recon:status-map";
const PROP_KEY = "ota-recon:property";
const MARKS_KEY = "ota-recon:dispute-marks";
const money = (n: number | null | undefined) => (n == null ? "—" : n.toFixed(2));

// Reading `localStorage` itself can throw when site data is blocked, so it is only touched inside the calls.
const storage = {
  getItem: (k: string) => localStorage.getItem(k),
  setItem: (k: string, v: string) => localStorage.setItem(k, v),
};

type Source = Pick<Loaded, "name" | "encoding" | "records">;

function withHeader(role: Role, src: Source, headerRow: number): Loaded {
  const table = toTable(src.records, headerRow);
  const chosen = loadMapping(role, table.headers) ?? {};
  return { ...src, headerRow, table, chosen, dateChoice: null, mapping: { ...guessMapping(role, table.headers), ...chosen } };
}

function load(role: Role, name: string, text: string, encoding: Encoding): Loaded | string {
  const notCsv = notCsvReason(name, text);
  if (notCsv) return notCsv;
  const records = parseRecords(text);
  const headerRow = findHeaderRow(role, records, (h) => Object.values(loadMapping(role, h) ?? {}).some(Boolean));
  if (records.length < headerRow + 2) return "This file has no rows. Save the report as CSV with a header row and try again.";
  return withHeader(role, { name, encoding, records }, headerRow);
}

const recordsOf = (l: Loaded) => applyMapping(l.table.headers, l.table.rows, l.mapping);
const notesOf = (l: Loaded | null) => (l ? readingNotes(recordsOf(l), l.dateChoice) : null);

/** The last change to dispute marks, so that it can be taken back. */
type Undo = { text: string; before: [string, Mark][]; selected: Set<string> };

type Files = Record<Role, Loaded | null>;

/** With both files loaded, picks the reservation number columns that actually match, unless the user chose them. */
function alignIds(f: Files): Files {
  if (!f.invoice || !f.pms) return f;
  const best = bestIdColumns(f.invoice, f.pms, { invoice: "id" in f.invoice.chosen, pms: "id" in f.pms.chosen });
  if (!best) return f;
  return {
    invoice: { ...f.invoice, mapping: { ...f.invoice.mapping, id: best.invoice } },
    pms: { ...f.pms, mapping: { ...f.pms.mapping, id: best.pms } },
  };
}

export default function Reconciler() {
  const [files, setFiles] = useState<Files>({ invoice: null, pms: null });
  const [errors, setErrors] = useState<Record<Role, string | null>>({ invoice: null, pms: null });
  const [rate, setRate] = useState("");
  const [currency, setCurrency] = useState("");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [filter, setFilter] = useState<Category | "all">("all");
  const [showText, setShowText] = useState(false);
  const [copied, setCopied] = useState(false);
  const [overrides, setOverrides] = useState<StatusOverrides>({});
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<Sort | null>(null);
  const [marks, setMarkState] = useState<Marks>({});
  const [undo, setUndo] = useState<Undo | null>(null);
  const [invoiceRef, setInvoiceRef] = useState("");
  const [property, setProperty] = useState("");

  useEffect(() => {
    try {
      setRate(localStorage.getItem(RATE_KEY) ?? "");
      setCurrency(localStorage.getItem(CUR_KEY) ?? "");
      setProperty(localStorage.getItem(PROP_KEY) ?? "");
      setMarkState(parseMarks(localStorage.getItem(MARKS_KEY)));
      setOverrides(parseOverrides(localStorage.getItem(STATUS_KEY)));
    } catch { /* storage unavailable */ }
    // Another tab changed something: show it here too. `key` is null when all storage was cleared.
    const onStorage = (e: StorageEvent) => {
      if (e.key === MARKS_KEY || e.key === null) setMarkState(parseMarks(e.newValue));
      if (e.key === STATUS_KEY || e.key === null) setOverrides(parseOverrides(e.newValue));
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  function onStatus(key: string, status: Status | "") {
    setOverrides(updateStored(storage, STATUS_KEY, overrides, parseOverrides, (o) => {
      const n = { ...o };
      if (status) n[key] = status; else delete n[key];
      return n;
    }));
  }
  const persist = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* ignore */ } };

  function mark(ids: string[], m: Mark) {
    const lines = `${ids.length} line${ids.length === 1 ? "" : "s"}`;
    setUndo({
      text: m === "open" ? `Marks removed from ${lines}.` : `${lines} marked as ${MARK_LABEL[m].toLowerCase()}.`,
      before: ids.map((id) => [id, markOf(marks, id)]), selected,
    });
    setMarkState(updateStored(storage, MARKS_KEY, marks, parseMarks, (cur) => setMarks(cur, ids, m)));
    // A line that has been dealt with must not end up in the next dispute.
    if (m !== "open") {
      const dealt = new Set(ids);
      const done = new Set(rows.filter((r) => dealt.has(r.id)).map((r) => r.key));
      setSelected((s) => new Set([...s].filter((k) => !done.has(k))));
    }
  }

  function undoMark() {
    if (!undo) return;
    setMarkState(updateStored(storage, MARKS_KEY, marks, parseMarks, (cur) => restoreMarks(cur, undo.before)));
    setSelected(undo.selected);
    setUndo(null);
  }

  function setLoaded(role: Role, name: string, text: string, encoding: Encoding = "utf-8") {
    const r = load(role, name, text, encoding);
    if (typeof r === "string") {
      setErrors((e) => ({ ...e, [role]: r }));
      setFiles((f) => ({ ...f, [role]: null }));
    } else {
      setErrors((e) => ({ ...e, [role]: null }));
      setFiles((f) => alignIds({ ...f, [role]: r }));
    }
    setSelected(new Set());
    setUndo(null);
    setShowText(false);
  }

  async function onFile(role: Role, f: File) {
    try {
      const { text, encoding } = decodeCsv(new Uint8Array(await f.arrayBuffer()));
      setLoaded(role, f.name, text, encoding);
    }
    catch { setErrors((e) => ({ ...e, [role]: "The file could not be read." })); }
  }

  function onHeaderRow(role: Role, headerRow: number) {
    setFiles((f) => {
      const cur = f[role];
      return cur ? alignIds({ ...f, [role]: withHeader(role, cur, headerRow) }) : f;
    });
    setSelected(new Set());
    setUndo(null);
  }

  function onDateOrder(role: Role, dateChoice: DateOrder) {
    setFiles((f) => {
      const cur = f[role];
      return cur ? { ...f, [role]: { ...cur, dateChoice } } : f;
    });
  }

  function onMap(role: Role, key: string, header: string) {
    setFiles((f) => {
      const cur = f[role];
      if (!cur) return f;
      const chosen = { ...cur.chosen, [key]: header };
      saveMapping(role, cur.table.headers, chosen);
      return { ...f, [role]: { ...cur, chosen, mapping: { ...cur.mapping, [key]: header } } };
    });
  }

  function loadSample() {
    setLoaded("invoice", "sample-invoice.csv", SAMPLE_INVOICE);
    setLoaded("pms", "sample-pms.csv", SAMPLE_PMS);
    if (!rate) { setRate("15"); persist(RATE_KEY, "15"); }
  }

  const contractRate = parseAmount(rate, "any");
  const rateError = rate.trim() !== "" && (contractRate == null || contractRate <= 0 || contractRate >= 100);
  const ready = files.invoice && files.pms && !missingRequired("invoice", files.invoice.mapping).length && !missingRequired("pms", files.pms.mapping).length;

  const rows: ResultRow[] = useMemo(() => {
    if (!ready || !files.invoice || !files.pms) return [];
    return reconcile(toInvoiceLines(recordsOf(files.invoice), files.invoice.dateChoice), toPmsLines(recordsOf(files.pms), overrides, files.pms.dateChoice), rateError ? null : contractRate);
  }, [ready, files, contractRate, rateError, overrides]);

  // Few or no matches usually means the wrong reservation number column (or files for different periods).
  const lowMatch = useMemo(() => {
    if (!ready || !files.invoice || !files.pms) return null;
    const { invoice: i, pms: p } = files;
    const o = idOverlap(i.table, i.mapping.id, p.table, p.mapping.id);
    return o.total > 0 && o.matched * 2 < o.total ? { ...o, better: bestIdColumns(i, p) } : null;
  }, [ready, files]);

  const pmsStatuses = useMemo(() => {
    const p = files.pms;
    const col = p?.mapping.status ? p.table.headers.indexOf(p.mapping.status) : -1;
    if (!p || col < 0) return [];
    return distinctStatuses(p.table.rows.map((r) => r[col] ?? ""), overrides);
  }, [files.pms, overrides]);
  const invoiceNotes = useMemo(() => notesOf(files.invoice), [files.invoice]);
  const pmsNotes = useMemo(() => notesOf(files.pms), [files.pms]);
  const meta = { invoiceRef, property };

  const summary = summarize(rows);
  const chosen = rows.filter((r) => r.category === "suspect" && selected.has(r.key));
  const visible = useMemo(() => viewRows(rows, { category: filter, query, sort }), [rows, filter, query, sort]);
  const suspects = rows.filter((r) => r.category === "suspect");
  const claimable = suspects.filter((r) => r.overpaid > 0);
  const zeroCount = suspects.length - claimable.length;
  // "Select all" covers the lines on screen that ask for money and have not been dealt with yet.
  const selectable = visible.filter((r) => r.category === "suspect" && r.overpaid > 0 && markOf(marks, r.id) === "open");
  const allSelected = selectable.length > 0 && selectable.every((r) => selected.has(r.key));
  const visibleKeys = new Set(visible.map((r) => r.key));
  const hiddenChosen = chosen.filter((r) => !visibleKeys.has(r.key)).length;
  const totals = markTotals(rows, marks);
  const markedCount = suspects.length - totals.open.count;
  const cur = currency.trim() ? `${currency.trim()} ` : "";

  function toggleAll() {
    setSelected((s) => {
      const n = new Set(s);
      for (const r of selectable) if (allSelected) n.delete(r.key); else n.add(r.key);
      return n;
    });
  }

  const sortHead = (by: SortKey, label: string, right = true) => (
    <th className={`p-2 ${right ? "text-right" : ""}`} aria-sort={sort?.by === by ? (sort.dir === "asc" ? "ascending" : "descending") : "none"}>
      <button type="button" className="whitespace-nowrap font-semibold uppercase tracking-wide hover:underline" onClick={() => setSort(nextSort(sort, by))}>
        {label}<span aria-hidden="true">{sort?.by === by ? (sort.dir === "asc" ? " ↑" : " ↓") : " ↕"}</span>
      </button>
    </th>
  );

  function toggle(key: string) {
    setSelected((s) => { const n = new Set(s); if (n.has(key)) n.delete(key); else n.add(key); return n; });
  }

  async function copyText() {
    try { await navigator.clipboard.writeText(disputeText(chosen, currency.trim(), meta)); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { setShowText(true); }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end gap-4">
        <button type="button" className="btn" onClick={loadSample}>Try with sample data</button>
        <label className="block">
          <span className="label">Contract commission rate (%)</span>
          <input className="field w-32" inputMode="decimal" aria-label="Contract commission rate (%)" value={rate} placeholder="e.g. 15"
            onChange={(e) => { setRate(e.target.value); persist(RATE_KEY, e.target.value); }} />
        </label>
        <label className="block">
          <span className="label">Currency (optional)</span>
          <input className="field w-24" aria-label="Currency" value={currency} placeholder="EUR"
            onChange={(e) => { setCurrency(e.target.value); persist(CUR_KEY, e.target.value); }} />
        </label>
        {rateError && <p role="alert" className="text-sm text-brick">Enter a rate between 0 and 100, or leave it empty.</p>}
      </div>
      {!rateError && contractRate == null && (
        <p className="text-xs text-ink/60">Without a contract rate, rate mismatches are not checked and expected commission uses the invoice&apos;s own rate for each line.</p>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {(["invoice", "pms"] as Role[]).map((role) => (
          <FilePanel key={role} role={role} loaded={files[role]} error={errors[role]}
            notes={role === "invoice" ? invoiceNotes : pmsNotes} onHeaderRow={(n) => onHeaderRow(role, n)} onDateOrder={(o) => onDateOrder(role, o)}
            onFile={(f) => onFile(role, f)} onMap={(k, h) => onMap(role, k, h)}
            statuses={role === "pms" ? pmsStatuses : undefined} onStatus={onStatus} />
        ))}
      </div>

      {ready && (
        <section className="space-y-4" aria-label="Results">
          {lowMatch && (
            <div role="alert" className="card space-y-2 border-amber text-sm" data-testid="match-warning">
              <p>
                <strong>{lowMatch.matched === 0 ? "None" : `Only ${lowMatch.matched}`} of the {lowMatch.total} reservation numbers on the invoice {lowMatch.matched === 1 ? "was" : "were"} found in the PMS file.</strong>{" "}
                Check that “Reservation number” points to the booking site&apos;s number in both files, and that the files cover the same period.
              </p>
              {lowMatch.better && (
                <button type="button" className="btn-ghost" onClick={() => {
                  const b = lowMatch.better!;
                  if (b.invoice !== files.invoice?.mapping.id) onMap("invoice", "id", b.invoice);
                  if (b.pms !== files.pms?.mapping.id) onMap("pms", "id", b.pms);
                }}>
                  Match “{lowMatch.better.invoice}” with “{lowMatch.better.pms}” ({lowMatch.better.matched} of {lowMatch.better.total} found)
                </button>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-testid="summary">
            {CATEGORY_ORDER.map((c) => (
              <button key={c} type="button" onClick={() => setFilter(filter === c ? "all" : c)} aria-pressed={filter === c}
                className={`card text-left ${filter === c ? "ring-2 ring-teal" : ""}`} data-testid={`count-${c}`}>
                <span className="block text-xs uppercase tracking-wide text-ink/60">{CATEGORY_LABEL[c]}</span>
                <span className={`text-2xl font-bold ${c === "suspect" && summary[c] ? "text-brick" : ""}`} data-value>{summary[c]}</span>
              </button>
            ))}
          </div>

          <div className="card flex flex-wrap items-center gap-3" data-testid="selection-bar">
            <span className="text-sm">
              <span data-testid="selected-count">{chosen.length}</span> selected · estimated overpaid{" "}
              <strong data-testid="overpaid-total">{cur}{totalOverpaid(chosen).toFixed(2)}</strong>
              {hiddenChosen > 0 && <span className="text-amber" data-testid="hidden-selected"> · {hiddenChosen} not shown by the current filter</span>}
            </span>
            <span className="flex-1" />
            <button type="button" className="btn" disabled={!chosen.length}
              onClick={() => downloadText("commission-dispute.csv", toCsv(disputeRows(chosen)))}>Download CSV</button>
            <button type="button" className="btn-ghost" disabled={!chosen.length} onClick={copyText}>{copied ? "Copied" : "Copy dispute text"}</button>
            <button type="button" className="btn-ghost" disabled={!chosen.length} onClick={() => setShowText((v) => !v)}>{showText ? "Hide text" : "Show text"}</button>
            <button type="button" className="btn-ghost" disabled={!chosen.length} onClick={() => mark(chosen.map((r) => r.id), "disputed")}>Mark as disputed</button>
            <button type="button" className="btn-ghost" disabled={!chosen.length} onClick={() => setSelected(new Set())}>Clear selection</button>
          </div>
          {undo && (
            <p role="status" className="text-sm" data-testid="undo-bar">
              {undo.text} <button type="button" className="text-teal underline" onClick={undoMark}>Undo</button>
            </p>
          )}
          {markedCount > 0 && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" data-testid="mark-totals">
              {MARKS.filter((m) => totals[m].count > 0).map((m) => (
                <span key={m}>{MARK_LABEL[m]}: {totals[m].count} · {cur}{totals[m].amount.toFixed(2)}</span>
              ))}
              <span className="text-xs text-ink/60">Lines already marked are left out of “select all”. Marks are kept in this browser by reservation number.</span>
              <button type="button" className="text-xs text-teal underline" onClick={() => mark(suspects.map((r) => r.id), "open")}>Reset marks for these files</button>
            </div>
          )}
          {zeroCount > 0 && (
            <p className="text-xs text-ink/60" data-testid="zero-note">
              {zeroCount === 1 ? "1 suspect line has" : `${zeroCount} suspect lines have`} no overpaid amount and {zeroCount === 1 ? "is" : "are"} left out of “select all”.
              You can still tick {zeroCount === 1 ? "it" : "them"}; the dispute text lists such lines separately, without asking for a credit.
            </p>
          )}
          <div className="flex flex-wrap gap-4">
            <label className="block">
              <span className="label">Invoice number / period (optional)</span>
              <input className="field w-56" aria-label="Invoice number or period" value={invoiceRef} placeholder="e.g. 2026-11 or INV-123"
                onChange={(e) => setInvoiceRef(e.target.value)} />
            </label>
            <label className="block">
              <span className="label">Property name (optional)</span>
              <input className="field w-56" aria-label="Property name" value={property}
                onChange={(e) => { setProperty(e.target.value); persist(PROP_KEY, e.target.value); }} />
            </label>
          </div>
          {showText && chosen.length > 0 && (
            <textarea readOnly aria-label="Dispute text" className="field h-48 font-mono text-xs" value={disputeText(chosen, currency.trim(), meta)} />
          )}

          <div className="flex flex-wrap items-end gap-3">
            <label className="block">
              <span className="label">Find a reservation</span>
              <input type="search" className="field w-56" aria-label="Find a reservation" value={query} placeholder="Part of the number"
                onChange={(e) => setQuery(e.target.value)} />
            </label>
            <span className="pb-2 text-xs text-ink/60" data-testid="shown-count">{visible.length} of {rows.length} lines shown</span>
          </div>

          <div className="overflow-x-auto rounded-lg border border-line bg-white">
            <table className="w-full text-sm">
              <thead className="bg-paper text-left text-xs uppercase tracking-wide text-ink/70">
                <tr>
                  <th className="p-2">
                    <input type="checkbox" aria-label="Select all suspect lines" checked={allSelected} disabled={!selectable.length} onChange={toggleAll} />
                  </th>
                  {sortHead("id", "Reservation", false)}
                  <th className="p-2">Result</th>
                  <th className="p-2 text-right">Nights inv / PMS</th>
                  <th className="p-2 text-right">Amount inv / PMS</th>
                  <th className="p-2">PMS status</th>
                  {sortHead("charged", "Charged")}
                  {sortHead("expected", "Expected")}
                  {sortHead("overpaid", "Overpaid")}
                  <th className="p-2">Dispute</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((r) => (
                  <tr key={r.key} className="border-t border-line" data-testid="result-row" data-id={r.id} data-category={r.category}>
                    <td className="p-2">
                      {r.category === "suspect" && (
                        <input type="checkbox" aria-label={`Select ${r.id}`} checked={selected.has(r.key)} onChange={() => toggle(r.key)} />
                      )}
                    </td>
                    <td className="p-2 font-mono">
                      {r.id}
                      {r.invoice?.lines ? <span className="block font-sans text-xs text-ink/60">{r.invoice.lines} invoice rows</span> : null}
                    </td>
                    <td className="p-2" data-col="result">
                      <span className={badge(r.category)}>{CATEGORY_LABEL[r.category]}{r.reasons.length ? ` — ${reasonText(r)}` : ""}</span>
                      {r.belowRate && <span className="block text-xs text-ink/60">Charged below your contract rate; nothing to dispute</span>}
                    </td>
                    <td className="p-2 text-right">{r.invoice?.nights ?? "—"} / {r.pms?.nights ?? "—"}</td>
                    <td className="p-2 text-right">{money(r.invoice?.amount)} / {money(r.pms?.amount)}</td>
                    <td className="p-2" data-col="status">
                      {r.pms ? (r.pms.status === "active" ? "stayed" : r.pms.status === "noshow" ? "no-show" : "cancelled") : "—"}
                      {r.pms?.rooms ? <span className="block text-xs text-ink/60">{r.pms.rooms} PMS rows</span> : null}
                    </td>
                    <td className="p-2 text-right" data-col="charged">{money(r.charged)}</td>
                    <td className="p-2 text-right" data-col="expected">{money(r.expected)}</td>
                    <td className="p-2 text-right font-semibold" data-col="overpaid">{r.overpaid ? r.overpaid.toFixed(2) : ""}</td>
                    <td className="p-2">
                      {r.category === "suspect" && (
                        <select className="field w-28" aria-label={`Dispute status of ${r.id}`} value={markOf(marks, r.id)}
                          onChange={(e) => mark([r.id], e.target.value as Mark)}>
                          {MARKS.map((m) => <option key={m} value={m}>{MARK_LABEL[m]}</option>)}
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
                {!visible.length && (
                  <tr className="border-t border-line"><td colSpan={10} className="p-4 text-center text-ink/60">No lines match this search or filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink/60">
            Expected commission = contract rate × the lower of the invoice and PMS amount; for cancelled or no-show stays only the fee you
            collected is commissionable. Check the agency&apos;s own terms before disputing — this is an estimate, not advice.
          </p>
        </section>
      )}
    </div>
  );
}

function badge(c: Category) {
  const base = "inline-block rounded px-2 py-0.5 text-xs font-semibold ";
  if (c === "suspect") return base + "bg-brick/10 text-brick";
  if (c === "matched") return base + "bg-leaf/10 text-leaf";
  return base + "bg-amber/10 text-amber";
}
