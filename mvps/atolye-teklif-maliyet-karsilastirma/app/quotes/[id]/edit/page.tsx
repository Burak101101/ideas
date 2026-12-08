import { notFound, redirect } from "next/navigation";
import { db, getSettings, quoteNumber } from "@/lib/db";
import { QuoteForm } from "../../quote-form";
import { editBlockReason } from "@/lib/rules";

export const dynamic = "force-dynamic";

export default async function EditQuote({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const quote = await db.quote.findUnique({
    where: { id },
    include: { operations: { orderBy: { position: "asc" } }, materials: { orderBy: { position: "asc" } } },
  });
  if (!quote) notFound();
  if (editBlockReason(quote)) redirect(`/quotes/${id}`);
  const [machines, materials, s] = await Promise.all([
    db.machine.findMany({ orderBy: { name: "asc" } }),
    db.material.findMany({ orderBy: { name: "asc" } }),
    getSettings(),
  ]);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">Edit {quoteNumber(id)}</h1>
      <p className="text-sm text-stone-600">Saving re-prices every line with today’s machine rates and material prices and sets today as the quote date.</p>
      <QuoteForm
        id={id}
        machines={machines}
        materials={materials}
        symbol={s.currencySymbol}
        initial={{
          customer: quote.customer,
          customerContact: quote.customerContact,
          partName: quote.partName,
          quantity: String(quote.quantity),
          marginPct: String(quote.marginPct),
          notes: quote.notes,
          operations: quote.operations.map((o) => ({ machineId: String(o.machineId), description: o.description, setupHours: String(o.setupHours), cycleHours: String(o.cycleHours) })),
          materials: quote.materials.map((m) => ({ materialId: String(m.materialId), qtyPerPart: String(m.qtyPerPart) })),
        }}
      />
    </div>
  );
}
