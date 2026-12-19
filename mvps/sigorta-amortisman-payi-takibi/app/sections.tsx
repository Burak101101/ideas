"use client";
import { useState } from "react";
import { type Attachment, type Category, type Claim, type ItemSummary, type PaymentKind, removeItem } from "@/lib/claim";
import { fmtDate } from "@/lib/dates";
import { fmtMoney } from "@/lib/money";
import { newId } from "@/lib/storage";
import { LIMITS, validateItemForm, validateMoneyEntry } from "@/lib/validate";
import { ItemPicker } from "./item-picker";

type Save = (fn: (c: Claim) => Claim) => boolean;
const STORE_ERR = "Could not save — browser storage is full or blocked. Try a smaller attachment.";
const toInput = (cents: number) => (cents / 100).toFixed(2);
const names = (c: Claim, ids: string[]) => ids.map((id) => c.items.find((i) => i.id === id)?.name).filter(Boolean).join(", ") || "Not linked";

export function ItemsSection({ claim, rows, save }: { claim: Claim; rows: ItemSummary[]; save: Save }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState<Category>("structure");
  const [rcv, setRcv] = useState("");
  const [dep, setDep] = useState("");
  const [error, setError] = useState("");
  const reset = () => { setEditing(null); setName(""); setCategory("structure"); setRcv(""); setDep(""); setError(""); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateItemForm({ name, rcv, dep });
    if (!v.ok) return setError(v.error);
    if (claim.items.some((i) => i.id !== editing && i.name.toLowerCase() === v.value.name.toLowerCase()))
      return setError("An item with this name already exists.");
    const ok = save((c) => ({
      ...c,
      items: editing ? c.items.map((i) => (i.id === editing ? { ...i, ...v.value, category } : i)) : [...c.items, { id: newId(), ...v.value, category }],
    }));
    if (!ok) return setError(STORE_ERR);
    reset();
  }

  return (
    <section className="card" aria-labelledby="items-h">
      <h2 id="items-h" className="mb-1 text-lg font-semibold">Line items</h2>
      <p className="mb-3 text-xs text-ink/60">Copy each line from your insurer&rsquo;s estimate (statement of loss): replacement cost (RCV) and the depreciation they withheld.</p>
      {rows.length > 0 && (<>
        <p className="mb-1 text-xs text-ink/60 md:hidden" data-testid="scroll-hint">Swipe the table sideways to see holdback, claimable and receipts →</p>
        <div className="mb-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-sm">
            <thead><tr className="border-b border-line text-left text-xs uppercase text-ink/60">
              <th className="py-1">Item</th><th>Type</th><th className="text-right">RCV</th><th className="text-right">Depreciation</th>
              <th className="text-right">Paid</th><th className="text-right">Holdback</th><th className="text-right">Spent</th>
              <th className="text-right">Claimable</th><th className="pl-3">Docs</th><th></th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.item.id} data-testid="item-row" data-item={r.item.name} className="border-b border-line/60">
                  <td className="py-1.5 font-medium" data-col="name">{r.item.name}</td>
                  <td data-col="category">{r.item.category === "structure" ? "Structure" : "Contents"}</td>
                  <td className="text-right" data-col="rcv">{fmtMoney(r.item.rcvCents)}</td>
                  <td className="text-right" data-col="dep">{fmtMoney(r.item.depCents)}</td>
                  <td className="text-right" data-col="paid">{fmtMoney(r.paidCents)}</td>
                  <td className="text-right" data-col="holdback">{fmtMoney(r.pendingDepCents)}</td>
                  <td className="text-right" data-col="spent">{fmtMoney(r.spentCents)}</td>
                  <td className="text-right font-semibold" data-col="claimable">{fmtMoney(r.recoverableCents)}</td>
                  <td className="pl-3" data-col="docs">{r.missingReceipt
                    ? <span className="rounded bg-brick/10 px-1.5 py-0.5 text-xs font-semibold text-brick">Missing receipt</span>
                    : r.receipts.length > 0 ? <span className="text-xs text-leaf">{r.receipts.length} receipt{r.receipts.length > 1 ? "s" : ""}</span> : null}
                    {r.acvOwedCents > 0 && r.spentCents > 0 && <span className="ml-1 whitespace-nowrap rounded bg-amber/15 px-1.5 py-0.5 text-xs font-semibold text-amber" title="The insurer has not paid the full ACV for this item">ACV owed {fmtMoney(r.acvOwedCents)}</span>}</td>
                  <td className="whitespace-nowrap text-right">
                    <button className="text-xs text-teal underline" aria-label={`Edit item ${r.item.name}`} onClick={() => {
                      setEditing(r.item.id); setName(r.item.name); setCategory(r.item.category); setRcv(toInput(r.item.rcvCents)); setDep(toInput(r.item.depCents)); setError("");
                    }}>Edit</button>{" "}
                    <button className="text-xs text-brick underline" aria-label={`Delete item ${r.item.name}`} onClick={() => {
                      if (confirm(`Delete "${r.item.name}"? Payments and receipts stay but are unlinked from it.`)) { save((c) => removeItem(c, r.item.id)); if (editing === r.item.id) reset(); }
                    }}>Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>)}
      <form noValidate onSubmit={submit} className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr_auto] sm:items-end" aria-label="Line item form">
        <div><label className="label" htmlFor="item-name">Item</label>
          <input id="item-name" className="field" maxLength={LIMITS.name} value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Roof" /></div>
        <div><label className="label" htmlFor="item-cat">Type</label>
          <select id="item-cat" className="field" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            <option value="structure">Structure</option><option value="contents">Contents</option></select></div>
        <div><label className="label" htmlFor="item-rcv">RCV ($)</label>
          <input id="item-rcv" inputMode="decimal" className="field" value={rcv} onChange={(e) => setRcv(e.target.value)} /></div>
        <div><label className="label" htmlFor="item-dep">Depreciation ($)</label>
          <input id="item-dep" inputMode="decimal" className="field" value={dep} onChange={(e) => setDep(e.target.value)} /></div>
        <div className="flex gap-2">
          <button className="btn" type="submit">{editing ? "Save item" : "Add item"}</button>
          {editing && <button type="button" className="btn-ghost" onClick={reset}>Cancel</button>}
        </div>
        {error && <p role="alert" className="text-sm text-brick sm:col-span-5">{error}</p>}
      </form>
    </section>
  );
}

export function PaymentsSection({ claim, today, save }: { claim: Claim; today: string; save: Save }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [kind, setKind] = useState<PaymentKind>("acv");
  const [itemIds, setItemIds] = useState<string[]>([]);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const reset = () => { setEditing(null); setDate(""); setAmount(""); setKind("acv"); setItemIds([]); setNote(""); setError(""); };

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateMoneyEntry({ date, amount, text: note }, claim.lossDate, today, "payment");
    if (!v.ok) return setError(v.error);
    const p = { date: v.value.date, amountCents: v.value.amountCents, note: v.value.text, kind, itemIds };
    const ok = save((c) => ({ ...c, payments: editing ? c.payments.map((x) => (x.id === editing ? { ...x, ...p } : x)) : [...c.payments, { id: newId(), ...p }] }));
    if (!ok) return setError(STORE_ERR);
    reset();
  }

  const sorted = [...claim.payments].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <section className="card" aria-labelledby="pay-h">
      <h2 id="pay-h" className="mb-1 text-lg font-semibold">Payments received</h2>
      <p className="mb-3 text-xs text-ink/60">Each check or transfer from the insurer. Mark which items it pays; a payment linked to several items is split by their ACV.</p>
      {sorted.length > 0 && (
        <ul className="mb-4 divide-y divide-line text-sm">
          {sorted.map((p) => (
            <li key={p.id} data-testid="payment-row" className="flex flex-wrap items-center justify-between gap-2 py-1.5">
              <span><strong>{fmtMoney(p.amountCents)}</strong> on {fmtDate(p.date)} · {p.kind === "acv" ? "ACV payment" : "Depreciation released"} · <span className="text-ink/70">{names(claim, p.itemIds)}</span>{p.note && <span className="text-ink/60"> — {p.note}</span>}</span>
              <span className="whitespace-nowrap">
                <button className="text-xs text-teal underline" aria-label={`Edit payment ${fmtDate(p.date)}`} onClick={() => {
                  setEditing(p.id); setDate(p.date); setAmount(toInput(p.amountCents)); setKind(p.kind); setItemIds(p.itemIds); setNote(p.note); setError("");
                }}>Edit</button>{" "}
                <button className="text-xs text-brick underline" aria-label={`Delete payment ${fmtDate(p.date)}`} onClick={() => {
                  if (confirm("Delete this payment?")) { save((c) => ({ ...c, payments: c.payments.filter((x) => x.id !== p.id) })); if (editing === p.id) reset(); }
                }}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <form noValidate onSubmit={submit} className="grid gap-2 sm:grid-cols-4 sm:items-end" aria-label="Payment form">
        <div><label className="label" htmlFor="pay-date">Payment date</label>
          <input id="pay-date" type="date" className="field" value={date} min={claim.lossDate} max={today} onChange={(e) => setDate(e.target.value)} /></div>
        <div><label className="label" htmlFor="pay-amount">Amount ($)</label>
          <input id="pay-amount" inputMode="decimal" className="field" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        <div><label className="label" htmlFor="pay-kind">Kind</label>
          <select id="pay-kind" className="field" value={kind} onChange={(e) => setKind(e.target.value as PaymentKind)}>
            <option value="acv">ACV payment</option><option value="depreciation">Depreciation released</option></select></div>
        <div><label className="label" htmlFor="pay-note">Note</label>
          <input id="pay-note" className="field" maxLength={LIMITS.note} value={note} placeholder="check #" onChange={(e) => setNote(e.target.value)} /></div>
        <div className="sm:col-span-4"><ItemPicker legend="Pays for" items={claim.items} value={itemIds} onChange={setItemIds} /></div>
        {error && <p role="alert" className="text-sm text-brick sm:col-span-4">{error}</p>}
        <div className="flex gap-2 sm:col-span-4">
          <button className="btn" type="submit">{editing ? "Save payment" : "Add payment"}</button>
          {editing && <button type="button" className="btn-ghost" onClick={reset}>Cancel</button>}
        </div>
      </form>
    </section>
  );
}

function readFile(f: File): Promise<Attachment> {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res({ name: f.name.slice(0, 120), type: f.type || "application/octet-stream", dataUrl: String(r.result) });
    r.onerror = () => rej(r.error);
    r.readAsDataURL(f);
  });
}

export function ReceiptsSection({ claim, today, save }: { claim: Claim; today: string; save: Save }) {
  const [editing, setEditing] = useState<string | null>(null);
  const [date, setDate] = useState("");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [itemIds, setItemIds] = useState<string[]>([]);
  const [attachment, setAttachment] = useState<Attachment | null>(null);
  const [fileKey, setFileKey] = useState(0);
  const [error, setError] = useState("");
  const reset = () => { setEditing(null); setDate(""); setAmount(""); setDescription(""); setItemIds([]); setAttachment(null); setFileKey((k) => k + 1); setError(""); };

  async function pickFile(f: File | undefined) {
    if (!f) return setAttachment(null);
    if (f.size > LIMITS.attachmentBytes) { setFileKey((k) => k + 1); return setError("Attachments must be 1 MB or smaller (they are stored in this browser)."); }
    setError("");
    setAttachment(await readFile(f));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const v = validateMoneyEntry({ date, amount, text: description }, claim.lossDate, today, "receipt");
    if (!v.ok) return setError(v.error);
    if (!v.value.text) return setError("Describe what the receipt is for.");
    if (itemIds.length === 0) return setError("Link the receipt to at least one line item.");
    const r = { date: v.value.date, amountCents: v.value.amountCents, description: v.value.text, itemIds, attachment };
    const ok = save((c) => ({ ...c, receipts: editing ? c.receipts.map((x) => (x.id === editing ? { ...x, ...r } : x)) : [...c.receipts, { id: newId(), ...r }] }));
    if (!ok) return setError(STORE_ERR);
    reset();
  }

  const sorted = [...claim.receipts].sort((a, b) => a.date.localeCompare(b.date));
  return (
    <section className="card" aria-labelledby="rec-h">
      <h2 id="rec-h" className="mb-1 text-lg font-semibold">Repair &amp; replacement receipts</h2>
      <p className="mb-3 text-xs text-ink/60">Invoices and receipts that prove you repaired or replaced. A receipt linked to several items is split by their RCV.</p>
      {sorted.length > 0 && (
        <ul className="mb-4 divide-y divide-line text-sm">
          {sorted.map((r) => (
            <li key={r.id} data-testid="receipt-row" className="flex flex-wrap items-center justify-between gap-2 py-1.5">
              <span><strong>{fmtMoney(r.amountCents)}</strong> on {fmtDate(r.date)} · {r.description} · <span className="text-ink/70">{names(claim, r.itemIds)}</span>
                {r.attachment && <> · <a className="text-teal underline" href={r.attachment.dataUrl} download={r.attachment.name}>{r.attachment.name}</a></>}</span>
              <span className="whitespace-nowrap">
                <button className="text-xs text-teal underline" aria-label={`Edit receipt ${r.description}`} onClick={() => {
                  setEditing(r.id); setDate(r.date); setAmount(toInput(r.amountCents)); setDescription(r.description); setItemIds(r.itemIds); setAttachment(r.attachment); setError("");
                }}>Edit</button>{" "}
                <button className="text-xs text-brick underline" aria-label={`Delete receipt ${r.description}`} onClick={() => {
                  if (confirm("Delete this receipt?")) { save((c) => ({ ...c, receipts: c.receipts.filter((x) => x.id !== r.id) })); if (editing === r.id) reset(); }
                }}>Delete</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <form noValidate onSubmit={submit} className="grid gap-2 sm:grid-cols-4 sm:items-end" aria-label="Receipt form">
        <div><label className="label" htmlFor="rec-date">Receipt date</label>
          <input id="rec-date" type="date" className="field" value={date} min={claim.lossDate} max={today} onChange={(e) => setDate(e.target.value)} /></div>
        <div><label className="label" htmlFor="rec-amount">Amount spent ($)</label>
          <input id="rec-amount" inputMode="decimal" className="field" value={amount} onChange={(e) => setAmount(e.target.value)} /></div>
        <div className="sm:col-span-2"><label className="label" htmlFor="rec-desc">Description</label>
          <input id="rec-desc" className="field" maxLength={LIMITS.description} value={description} placeholder="e.g. Roofing contractor final invoice" onChange={(e) => setDescription(e.target.value)} /></div>
        <div className="sm:col-span-4"><ItemPicker legend="Covers" items={claim.items} value={itemIds} onChange={setItemIds} /></div>
        <div className="sm:col-span-4">
          <label className="label" htmlFor="rec-file">Attachment (optional, ≤ 1 MB)</label>
          <input key={fileKey} id="rec-file" type="file" accept="image/*,application/pdf" className="text-sm" onChange={(e) => pickFile(e.target.files?.[0])} />
          {attachment && <span className="ml-2 text-xs text-ink/70">{attachment.name} <button type="button" className="text-brick underline" onClick={() => { setAttachment(null); setFileKey((k) => k + 1); }}>remove</button></span>}
        </div>
        {error && <p role="alert" className="text-sm text-brick sm:col-span-4">{error}</p>}
        <div className="flex gap-2 sm:col-span-4">
          <button className="btn" type="submit">{editing ? "Save receipt" : "Add receipt"}</button>
          {editing && <button type="button" className="btn-ghost" onClick={reset}>Cancel</button>}
        </div>
      </form>
    </section>
  );
}
