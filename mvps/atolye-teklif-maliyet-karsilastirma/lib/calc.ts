export type OpLine = { setupHours: number; cycleHours: number; rateCents: number };
export type MatLine = { qtyPerPart: number; unitPriceCents: number };
export type QuoteTotals = {
  machineCents: number;
  materialCents: number;
  costCents: number;
  perPartCents: number;
  priceCents: number;
  profitCents: number;
};

const EPS = 1e-9;

export function opHours(op: Pick<OpLine, "setupHours" | "cycleHours">, quantity: number): number {
  return round4(op.setupHours + op.cycleHours * quantity);
}

export function opCostCents(op: OpLine, quantity: number): number {
  return Math.round(opHours(op, quantity) * op.rateCents);
}

export function matCostCents(m: MatLine, quantity: number): number {
  return Math.round(m.qtyPerPart * quantity * m.unitPriceCents);
}

/**
 * Price = cost × (1 + margin%). The per-part price is rounded UP to the cent and the
 * quoted total is per-part × quantity, so the customer-facing numbers always multiply out.
 */
export function quoteTotals(q: { quantity: number; marginPct: number; operations: OpLine[]; materials: MatLine[] }): QuoteTotals {
  const machineCents = sum(q.operations.map((o) => opCostCents(o, q.quantity)));
  const materialCents = sum(q.materials.map((m) => matCostCents(m, q.quantity)));
  const costCents = machineCents + materialCents;
  const raw = (costCents * (1 + q.marginPct / 100)) / q.quantity;
  const perPartCents = q.quantity > 0 && raw > 0 ? Math.ceil(raw - EPS) : 0;
  const priceCents = perPartCents * q.quantity;
  return { machineCents, materialCents, costCents, perPartCents, priceCents, profitCents: priceCents - costCents };
}

export function variancePct(estimated: number, actual: number): number | null {
  if (!(estimated > 0)) return null;
  return ((actual - estimated) / estimated) * 100;
}

export type ActualTotals = {
  complete: boolean;
  machineCents: number;
  materialCents: number;
  costCents: number;
  profitCents: number;
  costVariancePct: number | null;
};

/** Actual cost uses the rates frozen on the quote, so the comparison isolates time and material overruns. */
export function actualTotals(a: {
  quantity: number;
  operations: (OpLine & { actualHours: number | null })[];
  materials: (MatLine & { actualCostCents: number | null })[];
  quoted: QuoteTotals;
}): ActualTotals {
  const complete =
    a.operations.every((o) => o.actualHours !== null) && a.materials.every((m) => m.actualCostCents !== null);
  const machineCents = sum(a.operations.map((o) => Math.round((o.actualHours ?? 0) * o.rateCents)));
  const materialCents = sum(a.materials.map((m) => m.actualCostCents ?? 0));
  const costCents = machineCents + materialCents;
  return {
    complete,
    machineCents,
    materialCents,
    costCents,
    profitCents: a.quoted.priceCents - costCents,
    costVariancePct: variancePct(a.quoted.costCents, costCents),
  };
}

export function sum(xs: number[]): number {
  return xs.reduce((s, x) => s + x, 0);
}

export function round4(x: number): number {
  return Math.round(x * 10000) / 10000;
}
