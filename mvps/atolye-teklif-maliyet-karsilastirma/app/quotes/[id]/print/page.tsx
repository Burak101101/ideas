import Link from "next/link";
import { notFound } from "next/navigation";
import { db, getSettings, quoteNumber } from "@/lib/db";
import { totalsOf } from "@/lib/view";
import { date, money, num } from "@/lib/format";
import { btnGhost } from "@/app/ui";
import { PrintButton } from "@/app/components/client-buttons";

export const dynamic = "force-dynamic";

export default async function PrintQuote({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const q = await db.quote.findUnique({
    where: { id },
    include: { operations: { orderBy: { position: "asc" } }, materials: { orderBy: { position: "asc" } } },
  });
  if (!q) notFound();
  const s = await getSettings();
  const t = totalsOf(q);
  const valid = new Date(q.quotedAt.getTime() + s.validityDays * 86400000);

  return (
    <div>
      <div className="mb-4 flex gap-2 print:hidden">
        <Link href={`/quotes/${q.id}`} className={btnGhost}>
          ← Back
        </Link>
        <PrintButton className={btnGhost} />
        <span className="self-center text-xs text-stone-500">Internal costs, rates and margin are not shown on this page.</span>
      </div>
      <article className="mx-auto max-w-3xl rounded-lg border border-stone-200 bg-white p-8 print:border-0 print:p-0" aria-label="Printable quote">
        <header className="flex flex-wrap justify-between gap-4 border-b border-stone-200 pb-4">
          <div>
            <p className="text-lg font-semibold">{s.shopName || "Your shop name"}</p>
            {s.shopContact && <p className="text-sm text-stone-600">{s.shopContact}</p>}
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-semibold tracking-tight">Quotation</h1>
            <p className="text-sm text-stone-600">{quoteNumber(q.id)}</p>
            <p className="text-sm text-stone-600">Date: {date(q.quotedAt)}</p>
            <p className="text-sm text-stone-600">Valid until: {date(valid)}</p>
          </div>
        </header>
        <section className="mt-4 text-sm">
          <p className="text-xs uppercase tracking-wide text-stone-500">Prepared for</p>
          <p className="text-base font-medium" data-testid="print-customer">{q.customer}</p>
          {q.customerContact && <p className="whitespace-pre-wrap text-stone-700" data-testid="print-customer-contact">{q.customerContact}</p>}
        </section>
        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-stone-300 text-left">
              <th className="py-2">Part</th>
              <th className="py-2 text-right">Quantity</th>
              <th className="py-2 text-right">Unit price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-stone-200">
              <td className="py-2 font-medium">{q.partName || "Machined part"}</td>
              <td className="py-2 text-right">{q.quantity}</td>
              <td className="py-2 text-right" data-testid="print-unit">{money(t.perPartCents, s.currencySymbol)}</td>
              <td className="py-2 text-right font-semibold" data-testid="print-total">{money(t.priceCents, s.currencySymbol)}</td>
            </tr>
          </tbody>
        </table>
        <section className="mt-6 text-sm">
          <p className="text-xs uppercase tracking-wide text-stone-500">Scope of work</p>
          <ul className="mt-1 list-disc pl-5" data-testid="print-items">
            {q.operations.map((o) => (
              <li key={`o${o.id}`}>{o.description ? `${o.description} (${o.machineName})` : o.machineName}</li>
            ))}
            {q.materials.map((m) => (
              <li key={`m${m.id}`}>
                Material: {m.materialName} — {num(m.qtyPerPart * q.quantity)} {m.unit} supplied by us
              </li>
            ))}
          </ul>
        </section>
        {q.notes && (
          <section className="mt-6 text-sm">
            <p className="text-xs uppercase tracking-wide text-stone-500">Notes</p>
            <p className="whitespace-pre-wrap">{q.notes}</p>
          </section>
        )}
        <p className="mt-8 text-xs text-stone-500">Prices exclude tax and shipping unless stated. This quotation is valid for {s.validityDays} days.</p>
      </article>
    </div>
  );
}
