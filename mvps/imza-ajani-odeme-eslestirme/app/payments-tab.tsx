"use client";

import { useMemo, useRef, useState } from "react";
import { buildPayments, guessMapping, parseCsvLines, type Mapping } from "@/lib/csv";
import { formatDate } from "@/lib/dates";
import { importPayments, paymentAssignedCents, paymentUnassignedCents, removePayment } from "@/lib/ledger";
import { formatMoney } from "@/lib/money";
import MatchPanel from "./match-panel";
import type { TabProps } from "./matcher";
import { btnDanger, btnGhost, btnPrimary, card, input, inputBase, label, plural } from "./ui";

type Draft = { name: string; rows: string[][]; lines: number[]; hasHeader: boolean; format: "signed" | "credit"; date: number; description: number; amount: number };

const MAX_FILE_BYTES = 5_000_000;

export default function PaymentsTab(props: TabProps) {
  const { ledger, setLedger, notify } = props;
  const [draft, setDraft] = useState<Draft | null>(null);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [matchId, setMatchId] = useState<string | null>(null);
  const [show, setShow] = useState<"all" | "open">("all");
  const [confirmId, setConfirmId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  async function onFile(f: File | undefined) {
    setDraftError(null);
    if (!f) return;
    if (f.size > MAX_FILE_BYTES) {
      setDraft(null);
      setDraftError("That file is larger than 5 MB. Export a shorter date range from your bank.");
      return;
    }
    const { rows, lines } = parseCsvLines(await f.text());
    if (rows.length === 0) {
      setDraft(null);
      setDraftError("That file has no rows.");
      return;
    }
    const g: Mapping = guessMapping(rows[0]);
    const hasHeader = g.date >= 0 || g.amount >= 0 || g.credit >= 0;
    setDraft({
      name: f.name,
      rows,
      lines,
      hasHeader,
      format: g.credit >= 0 ? "credit" : "signed",
      date: g.date,
      description: g.description,
      amount: g.credit >= 0 ? g.credit : g.amount,
    });
  }

  const width = draft ? Math.max(...draft.rows.slice(0, 20).map((r) => r.length)) : 0;
  const colName = (i: number) => {
    const h = draft?.hasHeader ? draft.rows[0][i]?.trim() : "";
    return h ? h : `Column ${i + 1}`;
  };

  function doImport() {
    if (!draft) return;
    if (draft.date < 0 || draft.amount < 0) {
      setDraftError("Choose the date column and the amount column.");
      return;
    }
    const map: Mapping = {
      date: draft.date,
      description: draft.description,
      amount: draft.format === "signed" ? draft.amount : -1,
      credit: draft.format === "credit" ? draft.amount : -1,
    };
    const r = buildPayments(draft.rows, map, draft.hasHeader, draft.lines);
    if (r.payments.length === 0 && r.outgoing === 0) {
      setDraftError("No rows could be read with these columns. Check the date and amount columns.");
      return;
    }
    const res = importPayments(ledger, r.payments);
    setLedger(res.ledger);
    const parts = [`Imported ${plural(res.added, "incoming payment")}.`];
    const skipped = [];
    if (r.outgoing) skipped.push(`${r.outgoing} outgoing`);
    if (res.duplicates) skipped.push(`${res.duplicates} already imported`);
    if (skipped.length) parts.push(`Skipped ${skipped.join(", ")}.`);
    if (r.invalid.length)
      parts.push(`Couldn't read ${plural(r.invalid.length, "row")} (line ${r.invalid.slice(0, 5).join(", ")}${r.invalid.length > 5 ? ", …" : ""}).`);
    notify({ kind: r.invalid.length ? "error" : "ok", text: parts.join(" ") });
    setDraft(null);
    setDraftError(null);
    if (fileRef.current) fileRef.current.value = "";
  }

  const list = useMemo(
    () =>
      ledger.payments
        .map((p) => ({ p, left: paymentUnassignedCents(ledger, p.id), assigned: paymentAssignedCents(ledger, p.id) }))
        .filter((r) => show === "all" || r.left > 0)
        .sort((a, b) => a.p.date.localeCompare(b.p.date) || a.p.description.localeCompare(b.p.description)),
    [ledger, show],
  );
  const matching = ledger.payments.find((p) => p.id === matchId) ?? null;

  const select = (key: "date" | "description" | "amount", text: string, allowNone: boolean) => (
    <div className="min-w-0">
      <label className={label} htmlFor={`map-${key}`}>
        {text}
      </label>
      <select
        id={`map-${key}`}
        className={input}
        value={String(draft![key])}
        onChange={(e) => setDraft({ ...draft!, [key]: Number(e.target.value) })}
      >
        <option value="-1">{allowNone ? "— none —" : "— choose —"}</option>
        {Array.from({ length: width }, (_, i) => (
          <option key={i} value={String(i)}>
            {colName(i)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="space-y-6">
      <section aria-label="Import bank CSV" className={card}>
        <h2 className="text-lg font-semibold">Import deposits</h2>
        <p className="mt-1 text-sm text-ink/70">
          Download your checking account activity as CSV from online banking and choose it here. Only money coming in is kept; repeated rows
          from an overlapping export are skipped.
        </p>
        <label className={`${label} mt-3`} htmlFor="csv-file">
          Bank CSV file
        </label>
        <input
          id="csv-file"
          ref={fileRef}
          type="file"
          accept=".csv,.txt,text/csv"
          className="mt-1 block w-full min-w-0 text-sm file:mr-3 file:rounded-md file:border-0 file:bg-teal/10 file:px-3 file:py-2 file:text-teal"
          onChange={(e) => onFile(e.target.files?.[0])}
        />
        {draftError && (
          <p role="alert" className="mt-2 text-sm text-brick">
            {draftError}
          </p>
        )}
        {draft && (
          <div className="mt-4 space-y-3">
            <p className="break-words text-sm text-ink/70">
              {draft.name}: {plural(draft.rows.length - (draft.hasHeader ? 1 : 0), "row")}. Tell us which columns are which.
            </p>
            <div className="max-w-full overflow-x-auto rounded-md border border-ink/10">
              <table className="min-w-full text-left text-xs">
                <caption className="sr-only">First rows of the file</caption>
                <tbody>
                  {draft.rows.slice(0, 4).map((r, i) => (
                    <tr key={i} className={i === 0 && draft.hasHeader ? "bg-ink/5 font-semibold" : ""}>
                      {Array.from({ length: width }, (_, c) => (
                        <td key={c} className="max-w-48 truncate whitespace-nowrap border-b border-ink/10 px-2 py-1">
                          {r[c] ?? ""}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={draft.hasHeader} onChange={(e) => setDraft({ ...draft, hasHeader: e.target.checked })} />
              First row is a header
            </label>
            <div className="grid gap-3 sm:grid-cols-4">
              {select("date", "Date column", false)}
              {select("description", "Description column", true)}
              <div className="min-w-0">
                <label className={label} htmlFor="map-format">
                  Amount format
                </label>
                <select
                  id="map-format"
                  className={input}
                  value={draft.format}
                  onChange={(e) => setDraft({ ...draft, format: e.target.value as Draft["format"] })}
                >
                  <option value="signed">One column, money out is negative</option>
                  <option value="credit">Separate deposit / credit column</option>
                </select>
              </div>
              {select("amount", "Amount column", false)}
            </div>
            <div className="flex flex-wrap gap-2">
              <button className={btnPrimary} onClick={doImport}>
                Import payments
              </button>
              <button
                className={btnGhost}
                onClick={() => {
                  setDraft(null);
                  if (fileRef.current) fileRef.current.value = "";
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </section>

      {matching && (
        <div ref={panelRef}>
          <MatchPanel {...props} payment={matching} onClose={() => setMatchId(null)} />
        </div>
      )}

      <section aria-labelledby="pay-h" className={card}>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <h2 id="pay-h" className="text-lg font-semibold">
            Incoming payments
          </h2>
          <label className="text-sm">
            <span className="sr-only">Show payments</span>
            <select className={`${inputBase} mt-0 w-auto`} value={show} onChange={(e) => setShow(e.target.value as typeof show)}>
              <option value="all">All payments</option>
              <option value="open">Needs matching</option>
            </select>
          </label>
        </div>
        {ledger.payments.length === 0 ? (
          <p className="text-sm text-ink/60">No deposits yet. Import a bank CSV above.</p>
        ) : list.length === 0 ? (
          <p className="text-sm text-ink/60">Every deposit is fully matched.</p>
        ) : null}
        <ul aria-label="Incoming payments" className="divide-y divide-ink/10">
          {list.map(({ p, left, assigned }) => (
            <li
              key={p.id}
              className={`flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between ${p.id === matchId ? "bg-teal/5" : ""}`}
            >
              <div className="min-w-0">
                <p className="break-words font-medium">{p.description || "(no description)"}</p>
                <p className="text-sm text-ink/70">
                  {formatDate(p.date)} · <span className="font-semibold text-ink">{formatMoney(p.amountCents)}</span> ·{" "}
                  {left === 0 ? (
                    <span className="text-moss">Fully assigned</span>
                  ) : (
                    <span className="text-amber">
                      {formatMoney(left)} unassigned{assigned > 0 && ` (${formatMoney(assigned)} assigned)`}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                {confirmId === p.id ? (
                  <>
                    <button
                      className={btnDanger}
                      onClick={() => {
                        setLedger(removePayment(ledger, p.id));
                        setConfirmId(null);
                        if (matchId === p.id) setMatchId(null);
                      }}
                    >
                      Confirm remove
                    </button>
                    <button className={btnGhost} onClick={() => setConfirmId(null)}>
                      Keep
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      className={btnPrimary}
                      aria-expanded={matchId === p.id}
                      onClick={() => {
                        setMatchId(p.id);
                        requestAnimationFrame(() => panelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
                      }}
                    >
                      Match
                    </button>
                    <button className={btnGhost} onClick={() => setConfirmId(p.id)} title="Remove a deposit that isn't signing income">
                      Remove
                    </button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
