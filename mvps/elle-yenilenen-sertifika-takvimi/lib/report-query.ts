import { db } from "./db";
import { isDate } from "./dates";
import { filterInstallations, type ReportFilter } from "./report";

export function readFilter(sp: Record<string, string | string[] | undefined>, today: string): ReportFilter {
  const one = (k: string) => {
    const v = sp[k];
    return (Array.isArray(v) ? v[0] : v) ?? "";
  };
  const from = isDate(one("from")) ? one("from") : today.slice(0, 8) + "01";
  const to = isDate(one("to")) ? one("to") : today;
  return { client: one("client"), from, to };
}

export async function reportRows(f: ReportFilter) {
  const rows = await db.installation.findMany({ where: { installedOn: { gte: f.from, lte: f.to }, ...(f.client ? { client: f.client } : {}) } });
  return filterInstallations(rows, f);
}

export async function reportClients() {
  const rows = await db.installation.findMany({ distinct: ["client"], select: { client: true }, orderBy: { client: "asc" } });
  return rows.map((r) => r.client);
}
