"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { deadline, summarize, totals, windowLabel } from "@/lib/claim";
import { fmtDate } from "@/lib/dates";
import { fmtMoney } from "@/lib/money";
import { useClaims } from "../../../use-claims";

export default function PrintPage() {
  const { id } = useParams<{ id: string }>();
  const { claims, loaded, today } = useClaims();
  const claim = claims.find((c) => c.id === id);
  if (!loaded) return <main className="p-6 text-sm">Loading…</main>;
  if (!claim) return <main className="p-6">Claim not found. <Link href="/" className="text-teal underline">Back</Link></main>;
  const rows = summarize(claim);
  const t = totals(claim);
  const d = deadline(claim);

  return (
    <main className="mx-auto max-w-5xl bg-white px-6 py-6 text-sm">
      <div className="no-print mb-4 flex gap-2">
        <Link href={`/claims/${id}`} className="btn-ghost">← Back</Link>
        <button className="btn" onClick={() => window.print()}>Print</button>
      </div>
      <h1 className="text-xl font-bold">Request for recoverable depreciation</h1>
      <p className="mt-1">Claim: <strong>{claim.name}</strong> · {claim.policyType} · Date of loss {fmtDate(claim.lossDate)}</p>
      <p>Time limit: {windowLabel(claim)}{d && <> → <strong>{fmtDate(d)}</strong></>} · Prepared {fmtDate(today)}</p>
      <table className="mt-4 w-full border-collapse text-xs" data-testid="summary-table">
        <thead><tr className="border-b-2 border-ink text-left">
          <th className="py-1 pr-2">Item</th><th className="text-right">RCV</th><th className="text-right">ACV paid</th>
          <th className="text-right">Spent</th><th className="text-right">Depreciation claimed</th><th className="pl-3">Receipts</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.item.id} data-testid="summary-row" className="border-b border-line align-top">
              <td className="py-1 pr-2">{r.item.name}</td>
              <td className="text-right">{fmtMoney(r.item.rcvCents)}</td>
              <td className="text-right">{fmtMoney(r.paidCents)}</td>
              <td className="text-right">{fmtMoney(r.spentCents)}</td>
              <td className="text-right font-semibold">{fmtMoney(r.recoverableCents)}</td>
              <td className="pl-3">{r.receipts.length ? r.receipts.map((x) => <div key={x.id}>{fmtDate(x.date)} — {x.description} ({fmtMoney(x.amountCents)})</div>) : <em>Missing receipt</em>}</td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr className="border-t-2 border-ink font-bold">
          <td className="py-1">Total</td><td className="text-right">{fmtMoney(t.rcvCents)}</td><td className="text-right">{fmtMoney(t.paidCents - t.unallocatedPaidCents)}</td>
          <td className="text-right">{fmtMoney(t.spentCents)}</td><td className="text-right" data-testid="summary-total">{fmtMoney(t.recoverableCents)}</td><td></td></tr></tfoot>
      </table>
      <p className="mt-4 text-xs text-ink/70">Copies of the receipts listed above are attached. Please release the depreciation shown in &ldquo;Depreciation claimed&rdquo;.</p>
    </main>
  );
}
