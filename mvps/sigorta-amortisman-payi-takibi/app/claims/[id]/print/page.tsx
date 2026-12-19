"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { deadline, ID_FIELDS, summarize, totals, windowLabel } from "@/lib/claim";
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
  const withFile = [...claim.receipts].filter((r) => r.attachment).sort((a, b) => a.date.localeCompare(b.date));
  const isImage = (t: string) => /^image\/(png|jpe?g|gif|webp)$/.test(t);
  const images = withFile.filter((r) => isImage(r.attachment!.type) && r.attachment!.dataUrl.startsWith(`data:${r.attachment!.type}`));
  const others = withFile.filter((r) => !images.includes(r));

  return (
    <main className="mx-auto max-w-5xl bg-white px-6 py-6 text-sm">
      <div className="no-print mb-4 flex gap-2">
        <Link href={`/claims/${id}`} className="btn-ghost">← Back</Link>
        <button className="btn" onClick={() => window.print()}>Print</button>
      </div>
      <h1 className="text-xl font-bold">Request for recoverable depreciation</h1>
      <dl className="mt-2 grid grid-cols-[max-content_1fr] gap-x-4 gap-y-0.5" data-testid="claim-ids">
        {ID_FIELDS.map(([k, label]) => (
          <div key={k} className="contents">
            <dt className="text-ink/70">{label}</dt>
            <dd data-field={k}>{claim[k] || <span className="no-print text-amber">not entered</span>}</dd>
          </div>
        ))}
        <dt className="text-ink/70">Policy type</dt><dd>{claim.policyType}</dd>
        <dt className="text-ink/70">Date of loss</dt><dd>{fmtDate(claim.lossDate)}</dd>
        <dt className="text-ink/70">Reference</dt><dd>{claim.name}</dd>
      </dl>
      <p className="mt-2">Time limit: {windowLabel(claim)}{d && <> → <strong>{fmtDate(d)}</strong></>} · Prepared {fmtDate(today)}</p>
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
      <p className="mt-4 text-xs text-ink/70">
        I have repaired or replaced the items above. Please release the depreciation shown in &ldquo;Depreciation claimed&rdquo;.
        {images.length > 0 && " Receipt images are reproduced below."}
        {others.length > 0 && ` Please also find attached: ${others.map((r) => r.attachment!.name).join(", ")}.`}
      </p>
      {others.length > 0 && (
        <p className="no-print mt-2 text-xs text-amber" data-testid="attach-separately">
          PDF receipts cannot be printed inside this page — download them here and send them with the letter:{" "}
          {others.map((r, i) => <span key={r.id}>{i > 0 && ", "}<a className="text-teal underline" href={r.attachment!.dataUrl} download={r.attachment!.name}>{r.attachment!.name}</a></span>)}
        </p>
      )}
      {images.length > 0 && (
        <section className="mt-6 break-before-page" data-testid="receipt-images">
          <h2 className="text-base font-bold">Receipt copies</h2>
          {images.map((r) => (
            <figure key={r.id} className="mt-4 break-inside-avoid">
              <figcaption className="mb-1 text-xs">{fmtDate(r.date)} — {r.description} ({fmtMoney(r.amountCents)})</figcaption>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.attachment!.dataUrl} alt={`Receipt: ${r.description}`} className="max-h-[900px] max-w-full border border-line" />
            </figure>
          ))}
        </section>
      )}
    </main>
  );
}
