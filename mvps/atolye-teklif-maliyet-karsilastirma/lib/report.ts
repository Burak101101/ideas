import { opHours, matCostCents, quoteTotals, variancePct, round4, sum } from "./calc";

export type Status = "draft" | "sent" | "won" | "lost";
export const STATUSES: Status[] = ["draft", "sent", "won", "lost"];

export function winRate(statuses: string[]) {
  const won = statuses.filter((s) => s === "won").length;
  const lost = statuses.filter((s) => s === "lost").length;
  const open = statuses.length - won - lost;
  return { won, lost, open, ratePct: won + lost > 0 ? (won / (won + lost)) * 100 : null };
}

export type CompletedJob = {
  id: number;
  number: string;
  customer: string;
  quantity: number;
  priceCents: number;
  operations: { machineName: string; setupHours: number; cycleHours: number; rateCents: number; actualHours: number }[];
  materials: { qtyPerPart: number; unitPriceCents: number; actualCostCents: number }[];
};

export type MachineRow = { machineName: string; operations: number; estimatedHours: number; actualHours: number; variancePct: number | null };
export type JobRow = { id: number; number: string; customer: string; priceCents: number; estimatedCostCents: number; actualCostCents: number; profitCents: number; costVariancePct: number | null };

export function buildReport(jobs: CompletedJob[]) {
  const byMachine = new Map<string, MachineRow>();
  let matEst = 0;
  let matAct = 0;
  const rows: JobRow[] = [];
  for (const j of jobs) {
    for (const o of j.operations) {
      const r = byMachine.get(o.machineName) ?? { machineName: o.machineName, operations: 0, estimatedHours: 0, actualHours: 0, variancePct: null };
      r.operations += 1;
      r.estimatedHours = round4(r.estimatedHours + opHours(o, j.quantity));
      r.actualHours = round4(r.actualHours + o.actualHours);
      byMachine.set(o.machineName, r);
    }
    const est = quoteTotals({ quantity: j.quantity, marginPct: 0, operations: j.operations, materials: j.materials });
    const jobMatEst = sum(j.materials.map((m) => matCostCents(m, j.quantity)));
    const jobMatAct = sum(j.materials.map((m) => m.actualCostCents));
    matEst += jobMatEst;
    matAct += jobMatAct;
    const actualCost = sum(j.operations.map((o) => Math.round(o.actualHours * o.rateCents))) + jobMatAct;
    rows.push({
      id: j.id,
      number: j.number,
      customer: j.customer,
      priceCents: j.priceCents,
      estimatedCostCents: est.costCents,
      actualCostCents: actualCost,
      profitCents: j.priceCents - actualCost,
      costVariancePct: variancePct(est.costCents, actualCost),
    });
  }
  const machines = [...byMachine.values()]
    .map((m) => ({ ...m, variancePct: variancePct(m.estimatedHours, m.actualHours) }))
    .sort((a, b) => (b.variancePct ?? -Infinity) - (a.variancePct ?? -Infinity));
  const losing = rows.filter((r) => r.profitCents < 0).sort((a, b) => a.profitCents - b.profitCents);
  return {
    machines,
    materials: { estimatedCents: matEst, actualCents: matAct, variancePct: variancePct(matEst, matAct) },
    jobs: rows,
    losing,
  };
}
