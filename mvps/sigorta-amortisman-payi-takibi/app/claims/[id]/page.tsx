"use client";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { alertFor, clockStart, deadline, ID_FIELDS, isSettled, summarize, totals, windowLabel, type Claim } from "@/lib/claim";
import { fmtDate } from "@/lib/dates";
import { fmtMoney } from "@/lib/money";
import { AlertBadge, alertText } from "../../badges";
import { ClaimForm } from "../../claim-form";
import { downloadCsv } from "../../download";
import { ItemsSection, PaymentsSection, ReceiptsSection } from "../../sections";
import { useClaims } from "../../use-claims";

export default function ClaimPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { claims, loaded, today, update } = useClaims();
  const [editing, setEditing] = useState(false);
  const claim = claims.find((c) => c.id === id);

  if (!loaded) return <main className="mx-auto max-w-6xl px-4 py-6 text-sm">Loading…</main>;
  if (!claim) return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <p>This claim was not found in this browser.</p>
      <Link href="/" className="text-teal underline">Back to all claims</Link>
    </main>
  );

  const save = (fn: (c: Claim) => Claim) => update((prev) => prev.map((c) => (c.id === id ? fn(c) : c)));
  const d = deadline(claim);
  const a = alertFor(claim, today);
  const t = totals(claim);
  const rows = summarize(claim);
  const tile = (label: string, v: number, testid: string, strong = false) => (
    <div className="rounded border border-line bg-paper/60 p-2">
      <div className="text-xs uppercase text-ink/60">{label}</div>
      <div data-testid={testid} className={`text-lg ${strong ? "font-bold text-teal" : "font-semibold"}`}>{fmtMoney(v)}</div>
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl space-y-5 px-4 py-6">
      <Link href="/" className="text-sm text-teal underline">← All claims</Link>
      <section className="card space-y-3">
        {editing ? (
          <ClaimForm initial={claim} today={today} submitLabel="Save claim" onCancel={() => setEditing(false)} onSubmit={(f) => {
            if (claim.payments.some((p) => p.date < f.lossDate) || claim.receipts.some((r) => r.date < f.lossDate))
              return "Some payments or receipts are dated before this date of loss. Fix them first.";
            if (!save((c) => ({ ...c, ...f }))) return "Could not save — browser storage is full or blocked.";
            setEditing(false);
            return null;
          }} />
        ) : (
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold">{claim.name}</h1>
              <p className="text-sm text-ink/70">{claim.policyType} · loss {fmtDate(claim.lossDate)} · {windowLabel(claim)}</p>
              {ID_FIELDS.some(([k]) => claim[k]) ? (
                <p className="text-sm text-ink/70" data-testid="claim-ids">
                  {ID_FIELDS.filter(([k]) => claim[k]).map(([k, label]) => `${label}: ${claim[k]}`).join(" · ")}
                </p>
              ) : (
                <p className="no-print text-xs text-amber" data-testid="claim-ids-missing">Add your insurer, policy and claim numbers (Edit claim) so the claim letter can be matched to your file.</p>
              )}
              <p className="mt-2 text-base" data-testid="deadline">
                {d ? <>Claim depreciation by <strong>{fmtDate(d)}</strong>{" "}
                  <span className="text-ink/70">({a.level === "none" ? `${a.daysLeft} days left; ` : ""}clock started {fmtDate(clockStart(claim)!)})</span></>
                  : "The deadline starts when you record the first ACV payment."}
                {" "}<AlertBadge alert={a} />
                {isSettled(claim) && <span data-testid="settled-badge" className="ml-1 inline-block rounded bg-leaf px-2 py-0.5 text-xs font-semibold text-white">All depreciation recovered</span>}
              </p>
            </div>
            <div className="no-print flex flex-wrap gap-2">
              <button className="btn-ghost" onClick={() => setEditing(true)}>Edit claim</button>
              <button className="btn-danger" onClick={() => {
                if (confirm(`Delete the claim "${claim.name}" and all its records?`)) { update((prev) => prev.filter((c) => c.id !== id)); router.push("/"); }
              }}>Delete claim</button>
            </div>
          </div>
        )}
        {a.level !== "none" && (
          <div role="status" data-testid="claim-alert" className={`rounded border-l-4 p-3 text-sm ${a.level === "passed" ? "border-brick bg-brick/5" : "border-amber bg-amber/10"}`}>
            {alertText(a)}
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 md:grid-cols-6">
          {tile("Replacement cost", t.rcvCents, "total-rcv")}
          {tile("Paid so far", t.paidCents, "total-paid")}
          {tile("Holdback pending", t.pendingDepCents, "total-holdback")}
          {tile("Balance not paid", t.remainingCents, "total-remaining")}
          {tile("Spent (receipts)", t.spentCents, "total-spent")}
          {tile("Claimable now", t.recoverableCents, "total-claimable", true)}
        </div>
        {t.acvOwedCents > 0 && t.spentCents > 0 && (
          <p data-testid="acv-owed" className="rounded border-l-4 border-amber bg-amber/10 p-2 text-sm">
            {fmtMoney(t.acvOwedCents)} of actual cash value (ACV) has not been paid yet. Receipts first count toward the ACV the insurer
            still owes; only spending above the ACV is withheld depreciation you can claim. Ask your insurer for the unpaid ACV.
          </p>
        )}
        {t.unallocatedPaidCents > 0 && <p className="text-xs text-amber">{fmtMoney(t.unallocatedPaidCents)} of payments is not linked to any line item, so item figures do not include it.</p>}
        <div className="no-print flex flex-wrap gap-2">
          <button className="btn" onClick={() => downloadCsv(claim)} disabled={claim.items.length === 0}>Download claim summary (CSV)</button>
          <Link className="btn-ghost" href={`/claims/${id}/print`}>Printable summary</Link>
        </div>
      </section>
      <ItemsSection claim={claim} rows={rows} save={save} />
      <PaymentsSection claim={claim} today={today} save={save} />
      <ReceiptsSection claim={claim} today={today} save={save} />
    </main>
  );
}
