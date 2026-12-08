import { db, getSettings } from "@/lib/db";
import { QuoteForm } from "../quote-form";

export const dynamic = "force-dynamic";

export default async function NewQuote() {
  const [machines, materials, s] = await Promise.all([
    db.machine.findMany({ orderBy: { name: "asc" } }),
    db.material.findMany({ orderBy: { name: "asc" } }),
    getSettings(),
  ]);
  const first = (xs: { id: number }[]) => (xs.length === 1 ? String(xs[0].id) : "");
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold tracking-tight">New quote</h1>
      <QuoteForm
        id={null}
        machines={machines}
        materials={materials}
        symbol={s.currencySymbol}
        initial={{
          customer: "",
          customerContact: "",
          partName: "",
          quantity: "1",
          marginPct: "20",
          notes: "",
          operations: [{ machineId: first(machines), description: "", setupHours: "", cycleHours: "" }],
          materials: materials.length ? [{ materialId: first(materials), qtyPerPart: "" }] : [],
        }}
      />
    </div>
  );
}
