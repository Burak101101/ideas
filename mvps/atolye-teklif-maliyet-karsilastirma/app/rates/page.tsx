import { db, getSettings } from "@/lib/db";
import { Machines, Materials, SettingsForm } from "./forms";

export const dynamic = "force-dynamic";

const plain = (cents: number) => (cents / 100).toFixed(2).replace(/\.00$/, "");

export default async function RatesPage() {
  const [machines, materials, s] = await Promise.all([
    db.machine.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { operations: true } } } }),
    db.material.findMany({ orderBy: { name: "asc" }, include: { _count: { select: { lines: true } } } }),
    getSettings(),
  ]);
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">Rates</h1>
      <Machines symbol={s.currencySymbol} machines={machines.map((m) => ({ id: m.id, name: m.name, rate: plain(m.hourlyRateCents), used: m._count.operations }))} />
      <Materials symbol={s.currencySymbol} materials={materials.map((m) => ({ id: m.id, name: m.name, unit: m.unit, price: plain(m.unitPriceCents), used: m._count.lines }))} />
      <SettingsForm s={s} />
    </div>
  );
}
