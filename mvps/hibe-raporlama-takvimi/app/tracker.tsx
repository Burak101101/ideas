"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildIcs } from "@/lib/ics";
import { formatDate, relativeDays } from "@/lib/format";
import {
  budgetSummary,
  centsToInput,
  formatMoney,
  formatPercent,
  grantLabel,
  isIsoDate,
  localToday,
  newId,
  parseAmount,
  reportFlag,
  reportLabel,
  upcomingReports,
  validateGrantInput,
  type Grant,
  type GrantErrors,
  type GrantInput,
  type ReportFlag,
  type ReportKind,
  type UpcomingRow,
} from "@/lib/model";
import { exportJson, loadData, parseImport, saveData } from "@/lib/storage";

type Notice = { kind: "ok" | "error"; text: string } | null;

const input =
  "mt-1 w-full rounded-md border border-ink/20 bg-white px-3 py-2 text-sm focus:border-plum focus:outline-none focus:ring-2 focus:ring-plum/30";
const btn =
  "rounded-md px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";
const btnPrimary = `${btn} bg-plum text-white hover:bg-plum/90`;
const btnGhost = `${btn} border border-ink/20 bg-white hover:bg-ink/5`;
const card = "rounded-xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5";

function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function storage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export default function Tracker() {
  const [grants, setGrants] = useState<Grant[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [form, setForm] = useState<{ id: string | null } | null>(null);
  const [notice, setNotice] = useState<Notice>(null);
  const [saveFailed, setSaveFailed] = useState(false);
  const [today, setToday] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setGrants(loadData(storage()));
    setToday(localToday());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) setSaveFailed(!saveData(storage(), grants));
  }, [grants, loaded]);

  const rows = useMemo(() => (today ? upcomingReports(grants, today) : []), [grants, today]);
  const counts = useMemo(
    () => ({
      overdue: rows.filter((r) => r.flag === "overdue").length,
      soon: rows.filter((r) => r.flag === "soon").length,
      pending: rows.filter((r) => r.report.status === "pending").length,
    }),
    [rows],
  );
  const selected = grants.find((g) => g.id === selectedId) ?? null;

  const updateGrant = (id: string, fn: (g: Grant) => Grant) =>
    setGrants((gs) => gs.map((g) => (g.id === id ? fn(g) : g)));

  function saveGrant(id: string | null, v: GrantInput & { name: string }) {
    const fields = {
      funder: v.funder.trim(),
      name: v.name.trim(),
      amountCents: parseAmount(v.amount).cents,
      startDate: v.startDate,
      endDate: v.endDate,
    };
    if (id) {
      updateGrant(id, (g) => ({ ...g, ...fields }));
    } else {
      const g: Grant = { id: newId(), ...fields, reports: [], budget: [], expenses: [] };
      setGrants((gs) => [...gs, g]);
      setSelectedId(g.id);
    }
    setForm(null);
  }

  function deleteGrant(id: string) {
    setGrants((gs) => gs.filter((g) => g.id !== id));
    if (selectedId === id) setSelectedId(null);
    if (form?.id === id) setForm(null);
  }

  function toggleSubmitted(row: UpcomingRow, submitted: boolean) {
    updateGrant(row.grant.id, (g) => ({
      ...g,
      reports: g.reports.map((r) => (r.id === row.report.id ? { ...r, status: submitted ? "submitted" : "pending" } : r)),
    }));
  }

  function onExportJson() {
    download(`grant-data-${localToday()}.json`, exportJson(grants), "application/json");
    setNotice({ kind: "ok", text: `Exported ${grants.length} grant${grants.length === 1 ? "" : "s"}.` });
  }

  function onIcs() {
    download("grant-report-deadlines.ics", buildIcs(grants), "text/calendar");
    const n = rows.length;
    setNotice({ kind: "ok", text: `Calendar file with ${n} deadline${n === 1 ? "" : "s"} downloaded. Open it to add them to your calendar.` });
  }

  async function onImport(file: File | undefined) {
    if (!file) return;
    const res = parseImport(await file.text());
    if (fileRef.current) fileRef.current.value = "";
    if (res.error) {
      setNotice({ kind: "error", text: res.error });
      return;
    }
    if (grants.length > 0 && !window.confirm(`Replace your current ${grants.length} grant(s) with the ${res.grants.length} in this file?`))
      return;
    setGrants(res.grants);
    setSelectedId(null);
    setForm(null);
    setNotice({ kind: "ok", text: `Imported ${res.grants.length} grant${res.grants.length === 1 ? "" : "s"}.` });
  }

  function onClear() {
    if (!window.confirm("Delete all grants, reports and budget data from this browser? Export a JSON backup first if you need it.")) return;
    setGrants([]);
    setSelectedId(null);
    setForm(null);
    setNotice({ kind: "ok", text: "All data cleared." });
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Grant Report Calendar</h1>
          <p className="mt-1 max-w-xl text-sm text-ink/70">
            Every funder&apos;s reporting deadline in one list, budget vs. actual per grant, and a calendar file you can
            share with your team. Data stays in this browser.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className={btnGhost} onClick={onIcs} disabled={rows.length === 0}>
            Download .ics
          </button>
          <button className={btnGhost} onClick={onExportJson} disabled={grants.length === 0}>
            Export JSON
          </button>
          <label className={`${btnGhost} cursor-pointer focus-within:ring-2 focus-within:ring-plum/30`}>
            Import JSON
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="sr-only"
              onChange={(e) => onImport(e.target.files?.[0])}
            />
          </label>
          <button className={`${btnGhost} text-brick`} onClick={onClear} disabled={grants.length === 0}>
            Clear all data
          </button>
        </div>
      </header>

      {notice && (
        <div
          role={notice.kind === "error" ? "alert" : "status"}
          className={`mt-4 flex items-start justify-between gap-3 rounded-md px-3 py-2 text-sm ${
            notice.kind === "error" ? "bg-brick/10 text-brick" : "bg-moss/10 text-moss"
          }`}
        >
          <span>{notice.text}</span>
          <button className="text-xs underline" onClick={() => setNotice(null)}>
            Dismiss
          </button>
        </div>
      )}
      {saveFailed && (
        <p role="alert" className="mt-4 rounded-md bg-brick/10 px-3 py-2 text-sm text-brick">
          Your browser blocked saving. Changes will be lost when you close this tab — use Export JSON to keep a copy.
        </p>
      )}

      <div className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-6">
          <Upcoming rows={rows} counts={counts} onToggle={toggleSubmitted} onOpen={setSelectedId} />
          <section className={card} aria-labelledby="grants-h">
            <div className="flex items-center justify-between gap-2">
              <h2 id="grants-h" className="text-lg font-semibold">
                Grants
              </h2>
              <button className={btnPrimary} onClick={() => setForm({ id: null })}>
                Add grant
              </button>
            </div>
            {loaded && grants.length === 0 && (
              <p className="mt-3 text-sm text-ink/60">No grants yet. Add your first award to start tracking its reports.</p>
            )}
            <ul aria-label="Grants" className="mt-3 divide-y divide-ink/10">
              {grants.map((g) => (
                <GrantItem
                  key={g.id}
                  grant={g}
                  today={today}
                  active={g.id === selectedId}
                  onSelect={() => {
                    setSelectedId(g.id);
                    setForm(null);
                  }}
                  onEdit={() => {
                    setSelectedId(g.id);
                    setForm({ id: g.id });
                  }}
                  onDelete={() => deleteGrant(g.id)}
                />
              ))}
            </ul>
          </section>
        </div>

        <div className="space-y-6">
          {form ? (
            <GrantForm
              key={form.id ?? "new"}
              initial={form.id ? grants.find((g) => g.id === form.id) : undefined}
              onCancel={() => setForm(null)}
              onSave={(v) => saveGrant(form.id, v)}
            />
          ) : selected ? (
            <GrantDetail grant={selected} today={today} update={(fn) => updateGrant(selected.id, fn)} />
          ) : (
            <div className={`${card} text-sm text-ink/60`}>
              {grants.length ? "Select a grant to add reports and budget lines." : "Add a grant to get started."}
            </div>
          )}
        </div>
      </div>

      <footer className="mt-10 text-xs text-ink/50">
        Data is stored only in this browser&apos;s local storage. Export JSON regularly to back it up or move it to another
        computer.
      </footer>
    </div>
  );
}

function FlagBadge({ flag, submitted }: { flag: ReportFlag; submitted: boolean }) {
  if (submitted) return <span className="rounded-full bg-moss/15 px-2 py-0.5 text-xs font-medium text-moss">Submitted</span>;
  if (flag === "overdue")
    return <span className="rounded-full bg-brick px-2 py-0.5 text-xs font-semibold text-white">Overdue</span>;
  if (flag === "soon")
    return <span className="rounded-full bg-amber/15 px-2 py-0.5 text-xs font-semibold text-amber">Due soon</span>;
  return null;
}

function Upcoming({
  rows,
  counts,
  onToggle,
  onOpen,
}: {
  rows: UpcomingRow[];
  counts: { overdue: number; soon: number; pending: number };
  onToggle: (r: UpcomingRow, submitted: boolean) => void;
  onOpen: (grantId: string) => void;
}) {
  return (
    <section className={card} aria-labelledby="upcoming-h">
      <h2 id="upcoming-h" className="text-lg font-semibold">
        Upcoming reports
      </h2>
      <dl className="mt-3 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-brick/10 p-2">
          <dt className="text-xs text-brick">Overdue</dt>
          <dd data-testid="summary-overdue" className="text-xl font-bold text-brick">
            {counts.overdue}
          </dd>
        </div>
        <div className="rounded-lg bg-amber/10 p-2">
          <dt className="text-xs text-amber">Due in 14 days</dt>
          <dd data-testid="summary-soon" className="text-xl font-bold text-amber">
            {counts.soon}
          </dd>
        </div>
        <div className="rounded-lg bg-ink/5 p-2">
          <dt className="text-xs text-ink/60">Pending</dt>
          <dd data-testid="summary-pending" className="text-xl font-bold">
            {counts.pending}
          </dd>
        </div>
      </dl>
      {rows.length === 0 && <p className="mt-3 text-sm text-ink/60">No reports yet. Add reporting deadlines to a grant.</p>}
      <ul aria-label="Upcoming reports" className="mt-3 space-y-2">
        {rows.map((row) => {
          const submitted = row.report.status === "submitted";
          const tone =
            submitted
              ? "border-ink/10 bg-ink/[0.02] text-ink/60"
              : row.flag === "overdue"
                ? "border-brick/40 bg-brick/5"
                : row.flag === "soon"
                  ? "border-amber/40 bg-amber/5"
                  : "border-ink/10";
          const label = reportLabel(row.report);
          return (
            <li key={row.report.id} className={`flex items-start gap-3 rounded-lg border p-3 ${tone}`}>
              <div className="w-20 shrink-0 text-sm">
                <div className="font-semibold">{formatDate(row.report.dueDate)}</div>
                {!submitted && <div className="text-xs text-ink/60">{relativeDays(row.daysLeft)}</div>}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`text-sm font-medium ${submitted ? "line-through" : ""}`}>{label}</span>
                  <FlagBadge flag={row.flag} submitted={submitted} />
                </div>
                <button
                  className="mt-0.5 truncate text-left text-xs text-plum underline-offset-2 hover:underline"
                  onClick={() => onOpen(row.grant.id)}
                >
                  {grantLabel(row.grant)}
                </button>
              </div>
              <label className="flex shrink-0 items-center gap-1.5 text-xs">
                <input
                  type="checkbox"
                  className="h-4 w-4 accent-plum"
                  checked={submitted}
                  onChange={(e) => onToggle(row, e.target.checked)}
                  aria-label={`Submitted: ${label} for ${row.grant.funder}`}
                />
                <span aria-hidden>Sent</span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function GrantItem({
  grant,
  today,
  active,
  onSelect,
  onEdit,
  onDelete,
}: {
  grant: Grant;
  today: string;
  active: boolean;
  onSelect: () => void;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const pending = grant.reports.filter((r) => r.status === "pending");
  const next = pending.map((r) => r.dueDate).sort()[0];
  return (
    <li className={`py-3 ${active ? "-mx-2 rounded-lg bg-plum/5 px-2" : ""}`}>
      <div className="flex items-start justify-between gap-3">
        <button className="min-w-0 flex-1 text-left" onClick={onSelect} aria-current={active ? "true" : undefined}>
          <div className="font-medium">{grant.funder}</div>
          {grant.name && <div className="text-sm text-ink/70">{grant.name}</div>}
          <div className="mt-0.5 text-xs text-ink/60">
            {formatMoney(grant.amountCents)} · {formatDate(grant.startDate)} – {formatDate(grant.endDate)}
          </div>
          <div className="mt-0.5 text-xs text-ink/60">
            {pending.length} pending report{pending.length === 1 ? "" : "s"}
            {next && today && ` · next ${formatDate(next)}`}
          </div>
        </button>
        <div className="flex shrink-0 gap-1">
          <button className="rounded px-2 py-1 text-xs text-plum hover:bg-plum/10" onClick={onEdit} aria-label={`Edit grant ${grant.funder}`}>
            Edit
          </button>
          <button
            className="rounded px-2 py-1 text-xs text-brick hover:bg-brick/10"
            onClick={() => setConfirming(true)}
            aria-label={`Delete grant ${grant.funder}`}
          >
            Delete
          </button>
        </div>
      </div>
      {confirming && (
        <div role="group" aria-label="Confirm delete" className="mt-2 rounded-md bg-brick/10 p-2 text-sm text-brick">
          Delete {grant.funder} with its {grant.reports.length} report(s) and {grant.expenses.length} expense(s)?
          <div className="mt-2 flex gap-2">
            <button className={`${btn} bg-brick text-white`} onClick={onDelete}>
              Yes, delete
            </button>
            <button className={btnGhost} onClick={() => setConfirming(false)}>
              Keep
            </button>
          </div>
        </div>
      )}
    </li>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return msg ? (
    <p id={id} className="mt-1 text-xs text-brick">
      {msg}
    </p>
  ) : null;
}

function GrantForm({
  initial,
  onSave,
  onCancel,
}: {
  initial?: Grant;
  onSave: (v: GrantInput & { name: string }) => void;
  onCancel: () => void;
}) {
  const [v, setV] = useState({
    funder: initial?.funder ?? "",
    name: initial?.name ?? "",
    amount: initial ? centsToInput(initial.amountCents) : "",
    startDate: initial?.startDate ?? "",
    endDate: initial?.endDate ?? "",
  });
  const [errors, setErrors] = useState<GrantErrors>({});
  const set = (k: keyof typeof v) => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: e.target.value });

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs = validateGrantInput(v);
    setErrors(errs);
    if (Object.keys(errs).length === 0) onSave(v);
  }

  const field = (k: "funder" | "amount" | "startDate" | "endDate", label: string, type = "text", extra = {}) => (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input
        className={input}
        type={type}
        value={v[k]}
        onChange={set(k)}
        aria-invalid={errors[k] ? true : undefined}
        aria-describedby={errors[k] ? `err-${k}` : undefined}
        {...extra}
      />
      <FieldError id={`err-${k}`} msg={errors[k]} />
    </label>
  );

  return (
    <form aria-label="Grant details" className={card} onSubmit={submit} noValidate>
      <h2 className="text-lg font-semibold">{initial ? "Edit grant" : "New grant"}</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">{field("funder", "Funder", "text", { autoFocus: true, placeholder: "e.g. Riverside Community Foundation" })}</div>
        <label className="block text-sm sm:col-span-2">
          <span className="font-medium">Grant name (optional)</span>
          <input className={input} value={v.name} onChange={set("name")} placeholder="e.g. After-school literacy 2026" />
        </label>
        {field("amount", "Award amount ($)", "text", { inputMode: "decimal", placeholder: "25,000" })}
        <div className="hidden sm:block" />
        {field("startDate", "Start date", "date")}
        {field("endDate", "End date", "date")}
      </div>
      <div className="mt-5 flex gap-2">
        <button type="submit" className={btnPrimary}>
          Save grant
        </button>
        <button type="button" className={btnGhost} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

function GrantDetail({ grant, today, update }: { grant: Grant; today: string; update: (fn: (g: Grant) => Grant) => void }) {
  return (
    <>
      <div className={card}>
        <h2 className="text-lg font-semibold">{grantLabel(grant)}</h2>
        <p className="mt-1 text-sm text-ink/70">
          {formatMoney(grant.amountCents)} awarded · {formatDate(grant.startDate)} – {formatDate(grant.endDate)}
        </p>
      </div>
      <ReportsSection grant={grant} today={today} update={update} />
      <BudgetSection grant={grant} update={update} />
    </>
  );
}

function ReportsSection({ grant, today, update }: { grant: Grant; today: string; update: (fn: (g: Grant) => Grant) => void }) {
  const [kind, setKind] = useState<ReportKind>("narrative");
  const [due, setDue] = useState("");
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const sorted = [...grant.reports].sort((a, b) => a.dueDate.localeCompare(b.dueDate));

  function add(e: React.FormEvent) {
    e.preventDefault();
    if (!isIsoDate(due)) {
      setError("Enter the due date.");
      return;
    }
    update((g) => ({ ...g, reports: [...g.reports, { id: newId(), kind, title: title.trim(), dueDate: due, status: "pending" }] }));
    setDue("");
    setTitle("");
    setError("");
  }

  return (
    <section className={card} aria-labelledby="reports-h">
      <h3 id="reports-h" className="font-semibold">
        Reports for this grant
      </h3>
      <form className="mt-3 grid gap-3 sm:grid-cols-2 sm:items-end" onSubmit={add} noValidate>
        <label className="block text-sm">
          <span className="font-medium">Report type</span>
          <select className={input} value={kind} onChange={(e) => setKind(e.target.value as ReportKind)}>
            <option value="narrative">Narrative</option>
            <option value="financial">Financial</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="font-medium">Due date</span>
          <input
            className={input}
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "err-due" : undefined}
          />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Label (optional)</span>
          <input className={input} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Interim report" />
        </label>
        <button type="submit" className={`${btnPrimary} sm:justify-self-start`}>
          Add report
        </button>
      </form>
      <FieldError id="err-due" msg={error} />
      {sorted.length === 0 ? (
        <p className="mt-3 text-sm text-ink/60">No reports yet for this grant.</p>
      ) : (
        <ul className="mt-3 divide-y divide-ink/10">
          {sorted.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
              <span>
                <span className="font-medium">{formatDate(r.dueDate)}</span> · {reportLabel(r)}{" "}
                {today && <FlagBadge flag={reportFlag(r, today)} submitted={r.status === "submitted"} />}
              </span>
              <button
                className="rounded px-2 py-1 text-xs text-brick hover:bg-brick/10"
                onClick={() => update((g) => ({ ...g, reports: g.reports.filter((x) => x.id !== r.id) }))}
                aria-label={`Remove ${reportLabel(r)} due ${formatDate(r.dueDate)}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function BudgetSection({ grant, update }: { grant: Grant; update: (fn: (g: Grant) => Grant) => void }) {
  const [lineName, setLineName] = useState("");
  const [planned, setPlanned] = useState("");
  const [lineErr, setLineErr] = useState<{ name?: string; planned?: string }>({});
  const [exDate, setExDate] = useState("");
  const [exLine, setExLine] = useState("");
  const [exAmount, setExAmount] = useState("");
  const [exNote, setExNote] = useState("");
  const [exErr, setExErr] = useState<{ date?: string; amount?: string; line?: string }>({});
  const summary = budgetSummary(grant);
  const lineId = grant.budget.some((l) => l.id === exLine) ? exLine : (grant.budget[0]?.id ?? "");
  const lineName_ = (id: string) => grant.budget.find((l) => l.id === id)?.name ?? "—";

  function addLine(e: React.FormEvent) {
    e.preventDefault();
    const p = parseAmount(planned);
    const errs: typeof lineErr = {};
    if (!lineName.trim()) errs.name = "Name the budget line.";
    if (p.empty) errs.planned = "Enter the planned amount.";
    else if (p.error) errs.planned = p.error;
    setLineErr(errs);
    if (Object.keys(errs).length) return;
    const id = newId();
    update((g) => ({ ...g, budget: [...g.budget, { id, name: lineName.trim(), plannedCents: p.cents }] }));
    if (!exLine) setExLine(id);
    setLineName("");
    setPlanned("");
  }

  function addExpense(e: React.FormEvent) {
    e.preventDefault();
    const a = parseAmount(exAmount);
    const errs: typeof exErr = {};
    if (!isIsoDate(exDate)) errs.date = "Enter the expense date.";
    if (a.empty) errs.amount = "Enter the amount.";
    else if (a.error) errs.amount = a.error;
    if (!lineId) errs.line = "Add a budget line first.";
    setExErr(errs);
    if (Object.keys(errs).length) return;
    update((g) => ({
      ...g,
      expenses: [...g.expenses, { id: newId(), lineId, date: exDate, amountCents: a.cents, note: exNote.trim() }],
    }));
    setExAmount("");
    setExNote("");
  }

  const expenses = [...grant.expenses].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <section className={card} aria-labelledby="budget-h">
      <h3 id="budget-h" className="font-semibold">
        Budget vs. actual
      </h3>

      {summary.lines.length > 0 && (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[28rem] text-sm">
            <thead>
              <tr className="border-b border-ink/10 text-left text-xs text-ink/60">
                <th className="py-2 font-medium">Line</th>
                <th className="py-2 text-right font-medium">Planned</th>
                <th className="py-2 text-right font-medium">Spent</th>
                <th className="py-2 text-right font-medium">Remaining</th>
                <th className="py-2 text-right font-medium">Used</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {summary.lines.map((l) => {
                const over = l.remainingCents < 0;
                const used = grant.expenses.some((e) => e.lineId === l.line.id);
                return (
                  <tr key={l.line.id} className="border-b border-ink/5">
                    <td className="py-2">{l.line.name}</td>
                    <td className="py-2 text-right tabular-nums">{formatMoney(l.plannedCents)}</td>
                    <td className="py-2 text-right tabular-nums">{formatMoney(l.spentCents)}</td>
                    <td className={`py-2 text-right tabular-nums ${over ? "font-semibold text-brick" : ""}`}>
                      {formatMoney(l.remainingCents)}
                    </td>
                    <td className="py-2 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="hidden h-1.5 w-14 overflow-hidden rounded-full bg-ink/10 sm:block" aria-hidden>
                          <span
                            className={`block h-full ${over ? "bg-brick" : "bg-plum"}`}
                            style={{ width: `${Math.min(100, l.percent ?? 0)}%` }}
                          />
                        </span>
                        <span className={`tabular-nums ${over ? "font-semibold text-brick" : ""}`}>{formatPercent(l.percent)}</span>
                      </div>
                    </td>
                    <td className="py-2 text-right">
                      <button
                        className="rounded px-2 py-1 text-xs text-brick hover:bg-brick/10 disabled:opacity-40"
                        disabled={used}
                        title={used ? "Remove this line's expenses first" : undefined}
                        onClick={() => update((g) => ({ ...g, budget: g.budget.filter((b) => b.id !== l.line.id) }))}
                        aria-label={`Remove line ${l.line.name}`}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr className="font-semibold">
                <td className="py-2">Total</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(summary.total.plannedCents)}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(summary.total.spentCents)}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(summary.total.remainingCents)}</td>
                <td className="py-2 text-right tabular-nums">{formatPercent(summary.total.percent)}</td>
                <td />
              </tr>
            </tfoot>
          </table>
          {summary.total.plannedCents !== grant.amountCents && (
            <p className="mt-1 text-xs text-ink/60">
              Budget lines total {formatMoney(summary.total.plannedCents)}; award is {formatMoney(grant.amountCents)}.
            </p>
          )}
        </div>
      )}

      <form className="mt-4 grid gap-3 sm:grid-cols-[1fr_9rem_auto] sm:items-start" onSubmit={addLine} noValidate>
        <label className="block text-sm">
          <span className="font-medium">Budget line</span>
          <input className={input} value={lineName} onChange={(e) => setLineName(e.target.value)} placeholder="e.g. Program supplies" />
          <FieldError id="err-line" msg={lineErr.name} />
        </label>
        <label className="block text-sm">
          <span className="font-medium">Planned ($)</span>
          <input className={input} inputMode="decimal" value={planned} onChange={(e) => setPlanned(e.target.value)} />
          <FieldError id="err-planned" msg={lineErr.planned} />
        </label>
        <button type="submit" className={`${btnGhost} sm:mt-6`}>
          Add line
        </button>
      </form>

      <h4 className="mt-5 text-sm font-semibold">Record an expense</h4>
      <form className="mt-2 grid gap-3 sm:grid-cols-[9.5rem_1fr_8rem] sm:items-start" onSubmit={addExpense} noValidate>
        <label className="block text-sm">
          <span className="font-medium">Expense date</span>
          <input className={input} type="date" value={exDate} onChange={(e) => setExDate(e.target.value)} />
          <FieldError id="err-exdate" msg={exErr.date} />
        </label>
        <div className="text-sm">
          <label htmlFor={`exline-${grant.id}`} className="font-medium">
            Line
          </label>
          <select id={`exline-${grant.id}`} className={input} value={lineId} onChange={(e) => setExLine(e.target.value)} disabled={!grant.budget.length}>
            {grant.budget.length === 0 && <option value="">Add a budget line first</option>}
            {grant.budget.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
        <label className="block text-sm">
          <span className="font-medium">Amount ($)</span>
          <input className={input} inputMode="decimal" value={exAmount} onChange={(e) => setExAmount(e.target.value)} />
          <FieldError id="err-examount" msg={exErr.amount} />
        </label>
        <label className="block text-sm sm:col-span-2">
          <span className="font-medium">Note (optional)</span>
          <input className={input} value={exNote} onChange={(e) => setExNote(e.target.value)} placeholder="e.g. Invoice #1042" />
        </label>
        <button type="submit" className={`${btnPrimary} sm:mt-6`} disabled={!grant.budget.length}>
          Add expense
        </button>
      </form>

      {expenses.length > 0 && (
        <ul aria-label="Expenses" className="mt-4 divide-y divide-ink/10 text-sm">
          {expenses.map((x) => (
            <li key={x.id} className="flex items-center justify-between gap-2 py-2">
              <span className="min-w-0">
                <span className="font-medium">{formatDate(x.date)}</span> · {lineName_(x.lineId)} ·{" "}
                <span className="tabular-nums">{formatMoney(x.amountCents)}</span>
                {x.note && <span className="text-ink/60"> · {x.note}</span>}
              </span>
              <button
                className="shrink-0 rounded px-2 py-1 text-xs text-brick hover:bg-brick/10"
                onClick={() => update((g) => ({ ...g, expenses: g.expenses.filter((e) => e.id !== x.id) }))}
                aria-label={`Remove expense ${formatMoney(x.amountCents)} on ${formatDate(x.date)}`}
              >
                Remove
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
