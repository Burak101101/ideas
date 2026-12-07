import { quoteTotals, actualTotals } from "./calc";

type Q = {
  quantity: number;
  marginPct: number;
  operations: { setupHours: number; cycleHours: number; rateCents: number; actualHours: number | null }[];
  materials: { qtyPerPart: number; unitPriceCents: number; actualCostCents: number | null }[];
};

export function totalsOf(q: Q) {
  return quoteTotals(q);
}

export function actualsOf(q: Q) {
  const quoted = quoteTotals(q);
  return actualTotals({ quantity: q.quantity, operations: q.operations, materials: q.materials, quoted });
}
