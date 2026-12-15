import { db } from "./db";
import { filterInstallations, type ReportFilter } from "./report";
export { readFilter } from "./report";

export async function reportRows(f: ReportFilter) {
  const rows = await db.installation.findMany({ where: { installedOn: { gte: f.from, lte: f.to }, ...(f.client ? { client: f.client } : {}) } });
  return filterInstallations(rows, f);
}

export async function reportClients() {
  const rows = await db.installation.findMany({ distinct: ["client"], select: { client: true }, orderBy: { client: "asc" } });
  return rows.map((r) => r.client);
}
