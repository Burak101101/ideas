"use client";

import { useEffect, useMemo, useState } from "react";
import { BASE_RATES, calculate, isISODate, RATES_CHECKED, type Calc, type Invoice } from "@/lib/late";
import { formatGBP, summarizeByClient, toCSV } from "@/lib/ledger";
import { buildLetter, TIERS, type TierId } from "@/lib/letters";
import { parseStored, serialize, STORAGE_KEY } from "@/lib/storage";
import { EMPTY_SENDER, LEGACY_SENDER_KEY, parseSender, SENDER_KEY_V2, SENDER_LIMITS, serializeSender, type Sender } from "@/lib/sender";
import { dueFromDraft, LIMITS, paidDateError, termsOf, validateDraft, type Draft } from "@/lib/validate";

function localToday(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const STATUS_LABEL: Record<Calc["status"], string> = {
  "not-due": "Not yet due",
  overdue: "Overdue",
  "paid-late": "Paid late",
  "paid-on-time": "Paid on time",
};
const STATUS_STYLE: Record<Calc["status"], string> = {
  "not-due": "bg-sand text-ink",
  overdue: "bg-rust/15 text-rust",
  "paid-late": "bg-plum/15 text-plum",
  "paid-on-time": "bg-moss/15 text-moss",
};

const input =
  "w-full rounded-md border border-ink/20 bg-white px-3 py-2 text-sm focus:border-plum focus:outline-none focus:ring-2 focus:ring-plum/30";
const btn = "rounded-md px-3 py-2 text-sm font-medium transition-colors disabled:opacity-50";

type Form = Draft;

export default function Ledger() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [asOf, setAsOf] = useState("");
  const [sender, setSender] = useState<Sender>(EMPTY_SENDER);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [priorReminders, setPriorReminders] = useState(false);
  const [payError, setPayError] = useState("");
  const [form, setForm] = useState<Form>({ client: "", number: "", amount: "", issueDate: "", terms: "30" });
  const [errors, setErrors] = useState<string[]>([]);
  const [letterFor, setLetterFor] = useState<string | null>(null);
  const [tier, setTier] = useState<TierId>("formal");
  const [replyDays, setReplyDays] = useState("7");
  const [copied, setCopied] = useState<"" | "ok" | "fail">("");
  const [payingId, setPayingId] = useState<string | null>(null);
  const [payDate, setPayDate] = useState("");

  useEffect(() => {
    const today = localToday();
    setAsOf(today);
    setForm((f) => ({ ...f, issueDate: today }));
    try {
      setInvoices(parseStored(localStorage.getItem(STORAGE_KEY)));
      setSender(parseSender(localStorage.getItem(SENDER_KEY_V2), localStorage.getItem(LEGACY_SENDER_KEY)));
    } catch {
      /* storage unavailable — start empty */
    }
    setLoaded(true);
  }, []);

  function persist(next: Invoice[]) {
    setInvoices(next);
    try {
      localStorage.setItem(STORAGE_KEY, serialize(next));
    } catch {
      /* ignore */
    }
  }

  const validAsOf = isISODate(asOf) ? asOf : localToday();
  const rows = useMemo(
    () =>
      invoices
        .map((inv) => ({ inv, c: calculate(inv, validAsOf, BASE_RATES) }))
        .sort((a, b) => b.c.daysLate - a.c.daysLate || a.inv.dueDate.localeCompare(b.inv.dueDate)),
    [invoices, validAsOf],
  );
  const summary = useMemo(() => summarizeByClient(invoices, validAsOf, BASE_RATES), [invoices, validAsOf]);
  const grand = summary.reduce(
    (t, s) => ({
      principal: t.principal + s.overduePrincipalPence,
      interest: t.interest + s.interestPence,
      comp: t.comp + s.compensationPence,
    }),
    { principal: 0, interest: 0, comp: 0 },
  );

  const previewDue = dueFromDraft(form);

  function updateSender(patch: Partial<Sender>) {
    const next = { ...sender, ...patch };
    setSender(next);
    try {
      localStorage.setItem(SENDER_KEY_V2, serializeSender(next));
    } catch {
      /* ignore */
    }
  }

  function saveInvoice(e: React.FormEvent) {
    e.preventDefault();
    const { errors: errs, value } = validateDraft(form, invoices, editingId);
    setErrors(errs);
    if (!value) return;
    if (editingId) {
      persist(invoices.map((i) => (i.id === editingId ? { ...i, ...value } : i)));
      setEditingId(null);
      setForm((f) => ({ ...f, client: "", number: "", amount: "", terms: "30" }));
    } else {
      persist([...invoices, { id: crypto.randomUUID(), ...value, paidDate: null }]);
      setForm((f) => ({ ...f, number: "", amount: "" }));
    }
  }

  function startEdit(inv: Invoice) {
    setEditingId(inv.id);
    setErrors([]);
    setForm({
      client: inv.client,
      number: inv.number,
      amount: (inv.amountPence / 100).toFixed(2),
      issueDate: inv.issueDate,
      terms: String(termsOf(inv)),
    });
    document.getElementById("add-h")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function cancelEdit() {
    setEditingId(null);
    setErrors([]);
    setForm((f) => ({ ...f, client: "", number: "", amount: "", terms: "30" }));
  }

  function markPaid(inv: Invoice) {
    const err = paidDateError(inv, payDate, validAsOf);
    setPayError(err ?? "");
    if (err) return;
    persist(invoices.map((i) => (i.id === inv.id ? { ...i, paidDate: payDate } : i)));
    setPayingId(null);
  }

  function downloadCSV() {
    const blob = new Blob([toCSV(invoices, validAsOf, BASE_RATES)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `late-payments-${validAsOf}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const letterRow = rows.find((r) => r.inv.id === letterFor) ?? null;
  const letterText = letterRow
    ? buildLetter(tier, letterRow.inv, letterRow.c, {
        sender,
        asOf: validAsOf,
        priorReminders,
        replyDays: Math.min(60, Math.max(1, Number(replyDays) || 7)),
      })
    : "";

  async function copyLetter() {
    try {
      await navigator.clipboard.writeText(letterText);
      setCopied("ok");
    } catch {
      setCopied("fail");
    }
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-plum">Overdue Ledger</h1>
          <p className="mt-1 max-w-2xl text-sm text-ink/75">
            Track late business invoices, see the statutory interest and fixed compensation you are owed under UK
            late-payment law, and draft a claim letter in the tone you choose. Everything stays in this browser.
          </p>
        </div>
        <div className="flex gap-3">
          <label className="text-xs font-medium text-ink/70">
            Calculate as of
            <input
              type="date"
              className={input + " mt-1"}
              value={asOf}
              onChange={(e) => setAsOf(e.target.value)}
            />
          </label>
        </div>
      </header>

      <section aria-labelledby="add-h" className="mb-8 rounded-xl border border-ink/10 bg-white p-5 shadow-sm">
        <h2 id="add-h" className="mb-4 text-lg font-semibold">
          {editingId ? "Edit invoice" : "Add an invoice"}
        </h2>
        <form onSubmit={saveInvoice} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-6" noValidate>
          <label className="text-sm lg:col-span-2">
            Client
            <input className={input + " mt-1"} maxLength={LIMITS.client} value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
          </label>
          <label className="text-sm">
            Invoice number
            <input className={input + " mt-1"} maxLength={LIMITS.number} value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} />
          </label>
          <label className="text-sm">
            Amount (£)
            <input
              className={input + " mt-1"}
              inputMode="decimal"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
            />
          </label>
          <label className="text-sm">
            Invoice date
            <input type="date" className={input + " mt-1"} value={form.issueDate} onChange={(e) => setForm({ ...form, issueDate: e.target.value })} />
          </label>
          <label className="text-sm">
            Payment terms (days)
            <input
              className={input + " mt-1"}
              inputMode="numeric"
              value={form.terms}
              onChange={(e) => setForm({ ...form, terms: e.target.value })}
            />
          </label>
          <div className="flex flex-wrap items-center gap-4 sm:col-span-2 lg:col-span-6">
            <button type="submit" className={btn + " bg-plum text-white hover:bg-plum/90"}>
              {editingId ? "Save changes" : "Add invoice"}
            </button>
            {editingId && (
              <button type="button" className={btn + " text-ink/70 hover:bg-sand"} onClick={cancelEdit}>
                Cancel edit
              </button>
            )}
            <span className="text-sm text-ink/70" data-testid="due-preview">
              {previewDue ? `Due ${previewDue}` : "Due date: —"}
            </span>
            <span className="text-xs text-ink/60">If no payment period was agreed, the law applies 30 days.</span>
          </div>
          {errors.length > 0 && (
            <ul role="alert" className="list-disc rounded-md bg-rust/10 py-2 pl-8 pr-3 text-sm text-rust sm:col-span-2 lg:col-span-6">
              {errors.map((er) => (
                <li key={er}>{er}</li>
              ))}
            </ul>
          )}
        </form>
      </section>

      <section aria-labelledby="dash-h" className="mb-8">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <h2 id="dash-h" className="text-lg font-semibold">By client</h2>
          <div className="flex flex-wrap gap-4 text-sm" data-testid="grand-totals">
            <span>Overdue principal <strong>{formatGBP(grand.principal)}</strong></span>
            <span>Interest <strong>{formatGBP(grand.interest)}</strong></span>
            <span>Compensation <strong>{formatGBP(grand.comp)}</strong></span>
          </div>
        </div>
        {loaded && summary.length === 0 ? (
          <p className="rounded-xl border border-dashed border-ink/20 p-6 text-sm text-ink/70">
            No invoices yet. Add one above to see what each client owes you.
          </p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-ink/10 bg-white shadow-sm">
            <table className="w-full min-w-[640px] text-sm" aria-label="Totals by client">
              <thead className="bg-sand/60 text-left text-xs uppercase tracking-wide text-ink/70">
                <tr>
                  <th className="px-4 py-2">Client</th>
                  <th className="px-4 py-2 text-right">Invoices</th>
                  <th className="px-4 py-2 text-right">Overdue principal</th>
                  <th className="px-4 py-2 text-right">Interest</th>
                  <th className="px-4 py-2 text-right">Compensation</th>
                  <th className="px-4 py-2 text-right">Longest delay</th>
                </tr>
              </thead>
              <tbody>
                {summary.map((s) => (
                  <tr key={s.client} className="border-t border-ink/10" data-testid="client-row">
                    <td className="max-w-[16rem] px-4 py-2 font-medium [overflow-wrap:anywhere]">{s.client}</td>
                    <td className="px-4 py-2 text-right">{s.invoiceCount}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatGBP(s.overduePrincipalPence)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatGBP(s.interestPence)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatGBP(s.compensationPence)}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{s.longestDelayDays} days</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section aria-labelledby="inv-h" className="mb-8">
        <div className="mb-3 flex items-end justify-between gap-3">
          <h2 id="inv-h" className="text-lg font-semibold">Invoices</h2>
          <button
            type="button"
            onClick={downloadCSV}
            disabled={invoices.length === 0}
            className={btn + " border border-plum text-plum hover:bg-plum/10"}
          >
            Download CSV
          </button>
        </div>
        {rows.length > 0 && (
          <div className="overflow-x-auto rounded-xl border border-ink/10 bg-white shadow-sm">
            <table className="w-full min-w-[960px] text-sm" aria-label="Invoices">
              <thead className="bg-sand/60 text-left text-xs uppercase tracking-wide text-ink/70">
                <tr>
                  <th className="px-3 py-2">Client / invoice</th>
                  <th className="px-3 py-2 text-right">Amount</th>
                  <th className="px-3 py-2">Due</th>
                  <th className="px-3 py-2">Status</th>
                  <th className="px-3 py-2 text-right">Days late</th>
                  <th className="px-3 py-2 text-right">Rate</th>
                  <th className="px-3 py-2 text-right">Interest</th>
                  <th className="px-3 py-2 text-right">Compensation</th>
                  <th className="px-3 py-2 text-right">Claim</th>
                  <th className="px-3 py-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ inv, c }) => (
                  <tr key={inv.id} className="border-t border-ink/10 align-top" data-testid="invoice-row" data-invoice={inv.number}>
                    <td className="max-w-[14rem] px-3 py-2 [overflow-wrap:anywhere]">
                      <div className="font-medium">{inv.client}</div>
                      <div className="text-xs text-ink/60">{inv.number}</div>
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums">{formatGBP(inv.amountPence)}</td>
                    <td className="px-3 py-2 whitespace-nowrap">{inv.dueDate}</td>
                    <td className="px-3 py-2">
                      <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_STYLE[c.status]}`}>
                        {STATUS_LABEL[c.status]}
                      </span>
                      {inv.paidDate && <div className="mt-1 text-xs text-ink/60">paid {inv.paidDate}</div>}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums" data-col="days">{c.daysLate}</td>
                    <td
                      className="px-3 py-2 text-right tabular-nums"
                      title={`Base rate ${c.baseRate.toFixed(2)}% on ${c.referenceDate} + 8%${c.status === "not-due" && c.referenceDate > validAsOf ? " (estimate — reference date not reached yet)" : ""}`}
                      data-col="rate"
                    >
                      {c.annualRate.toFixed(2)}%
                      {c.status === "not-due" && (
                        <div className="text-[10px] font-normal text-ink/50" title="Final rate depends on the Bank Rate on the reference date">
                          estimate
                        </div>
                      )}
                    </td>
                    <td className="px-3 py-2 text-right tabular-nums" data-col="interest">{formatGBP(c.interestPence)}</td>
                    <td className="px-3 py-2 text-right tabular-nums" data-col="compensation">{formatGBP(c.compensationPence)}</td>
                    <td className="px-3 py-2 text-right font-semibold tabular-nums" data-col="claim">{formatGBP(c.totalClaimPence)}</td>
                    <td className="px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        {c.daysLate > 0 && (
                          <button
                            type="button"
                            className={btn + " bg-plum/10 px-2 py-1 text-plum hover:bg-plum/20"}
                            onClick={() => {
                              setLetterFor(inv.id);
                              setCopied("");
                            }}
                          >
                            Write letter
                          </button>
                        )}
                        {!inv.paidDate && payingId !== inv.id && (
                          <button
                            type="button"
                            className={btn + " bg-moss/10 px-2 py-1 text-moss hover:bg-moss/20"}
                            onClick={() => {
                              setPayingId(inv.id);
                              setPayDate(validAsOf);
                              setPayError("");
                            }}
                          >
                            Mark paid
                          </button>
                        )}
                        {payingId === inv.id && (
                          <span className="flex flex-wrap items-center gap-1">
                            <input
                              type="date"
                              aria-label="Payment date"
                              className="rounded border border-ink/20 px-1 py-0.5 text-xs"
                              min={inv.issueDate}
                              max={validAsOf}
                              value={payDate}
                              onChange={(e) => setPayDate(e.target.value)}
                            />
                            <button type="button" className={btn + " bg-moss px-2 py-1 text-white"} onClick={() => markPaid(inv)}>
                              Save
                            </button>
                            <button type="button" className={btn + " px-2 py-1"} onClick={() => setPayingId(null)}>
                              Cancel
                            </button>
                            {payError && (
                              <span role="alert" className="basis-full text-xs text-rust">
                                {payError}
                              </span>
                            )}
                          </span>
                        )}
                        {inv.paidDate && (
                          <button
                            type="button"
                            className={btn + " px-2 py-1 text-ink/70 hover:bg-sand"}
                            onClick={() => persist(invoices.map((i) => (i.id === inv.id ? { ...i, paidDate: null } : i)))}
                          >
                            Mark unpaid
                          </button>
                        )}
                        <button
                          type="button"
                          className={btn + " px-2 py-1 text-ink/80 hover:bg-sand"}
                          onClick={() => startEdit(inv)}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          className={btn + " px-2 py-1 text-rust hover:bg-rust/10"}
                          onClick={() => {
                            if (confirm(`Delete invoice ${inv.number} for ${inv.client}?`)) {
                              persist(invoices.filter((i) => i.id !== inv.id));
                              if (letterFor === inv.id) setLetterFor(null);
                              if (editingId === inv.id) cancelEdit();
                            }
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {letterRow && (
        <section aria-labelledby="letter-h" className="mb-8 rounded-xl border border-plum/30 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <h2 id="letter-h" className="text-lg font-semibold">
              Letter for {letterRow.inv.client} — {letterRow.inv.number}
            </h2>
            <button type="button" className={btn + " text-ink/70 hover:bg-sand"} onClick={() => setLetterFor(null)}>
              Close
            </button>
          </div>
          <fieldset className="mb-4 rounded-lg border border-ink/10 p-3">
            <legend className="px-1 text-sm font-medium">Your details</legend>
            <p className="mb-3 text-xs text-ink/60">
              Saved in this browser and used on every letter. Add a business name to write as &ldquo;we&rdquo;; leave it empty
              to write as &ldquo;I&rdquo;.
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-sm">
                Your name (for letters)
                <input
                  className={input + " mt-1"}
                  maxLength={SENDER_LIMITS.name}
                  value={sender.name}
                  placeholder="e.g. Sam Patel"
                  onChange={(e) => updateSender({ name: e.target.value })}
                />
              </label>
              <label className="text-sm">
                Business name (optional)
                <input
                  className={input + " mt-1"}
                  maxLength={SENDER_LIMITS.business}
                  value={sender.business}
                  placeholder="e.g. Patel Design Ltd"
                  onChange={(e) => updateSender({ business: e.target.value })}
                />
              </label>
              <label className="text-sm">
                Address and contact (one per line)
                <textarea
                  className={input + " mt-1"}
                  rows={3}
                  maxLength={SENDER_LIMITS.contact}
                  value={sender.contact}
                  placeholder={"12 Example Road, Leeds LS1 1AA\nsam@example.com"}
                  onChange={(e) => updateSender({ contact: e.target.value })}
                />
              </label>
              <label className="text-sm">
                Payment details (optional)
                <textarea
                  className={input + " mt-1"}
                  rows={3}
                  maxLength={SENDER_LIMITS.payment}
                  value={sender.payment}
                  placeholder="e.g. bank name, sort code and account number"
                  onChange={(e) => updateSender({ payment: e.target.value })}
                />
              </label>
            </div>
          </fieldset>
          <fieldset className="mb-4">
            <legend className="mb-2 text-sm font-medium">Tone</legend>
            <div className="grid gap-2 sm:grid-cols-3">
              {TIERS.map((t) => (
                <label
                  key={t.id}
                  className={`cursor-pointer rounded-lg border p-3 text-sm ${tier === t.id ? "border-plum bg-plum/5" : "border-ink/15"}`}
                >
                  <input
                    type="radio"
                    name="tier"
                    value={t.id}
                    checked={tier === t.id}
                    onChange={() => {
                      setTier(t.id);
                      setCopied("");
                    }}
                    className="mr-2 accent-plum"
                  />
                  <span className="font-medium">{t.label}</span>
                  <span className="mt-1 block text-xs text-ink/60">{t.hint}</span>
                </label>
              ))}
            </div>
          </fieldset>
          {tier === "final" && (
            <div className="mb-4 flex flex-wrap items-end gap-6">
              <label className="block max-w-xs text-sm">
                Reply deadline (days from the as-of date)
                <input className={input + " mt-1"} inputMode="numeric" value={replyDays} onChange={(e) => setReplyDays(e.target.value)} />
              </label>
              <label className="flex items-center gap-2 pb-2 text-sm">
                <input
                  type="checkbox"
                  className="accent-plum"
                  checked={priorReminders}
                  onChange={(e) => setPriorReminders(e.target.checked)}
                />
                I have already sent reminders about this invoice
              </label>
            </div>
          )}
          <p className="mb-2 text-xs text-ink/60">The letter is dated with the &ldquo;Calculate as of&rdquo; date.</p>
          <textarea
            aria-label="Letter text"
            readOnly
            value={letterText}
            rows={22}
            className="w-full rounded-md border border-ink/15 bg-paper/50 p-3 font-mono text-xs leading-relaxed sm:text-sm"
          />
          <div className="mt-3 flex items-center gap-3">
            <button type="button" className={btn + " bg-plum text-white hover:bg-plum/90"} onClick={copyLetter}>
              Copy
            </button>
            <span role="status" className="text-sm">
              {copied === "ok" && <span className="text-moss">Copied to clipboard.</span>}
              {copied === "fail" && <span className="text-rust">Could not copy — select the text and copy it manually.</span>}
            </span>
          </div>
        </section>
      )}

      <footer className="border-t border-ink/10 pt-4 text-xs leading-relaxed text-ink/60">
        <p>
          Statutory interest is 8% over the Bank of England base rate in force on 30 June or 31 December before interest
          starts to run, fixed for the life of the debt, charged as simple daily interest. Fixed compensation is £40 (under
          £1,000), £70 (£1,000–£9,999.99) or £100 (£10,000+) per invoice. Applies to business-to-business debts in England,
          Wales and Northern Ireland where the contract sets no other interest rate. Base rates last checked {RATES_CHECKED}.
          This is a calculation aid, not legal advice.
        </p>
      </footer>
    </main>
  );
}
