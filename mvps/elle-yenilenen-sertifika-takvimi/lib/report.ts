import { isDate } from "./dates";

export type ReportRow = {
  installedOn: string;
  client: string;
  deviceName: string;
  endpoint: string;
  commonName: string;
  owner: string;
  cycle: string;
};

export type ReportFilter = { client: string; from: string; to: string };

/** Query → filter. Invalid dates fall back to this month, and are listed in `ignored` so the page can say so. */
export function readFilter(sp: Record<string, string | string[] | undefined>, today: string): ReportFilter & { ignored: string[] } {
  const one = (k: string) => {
    const v = sp[k];
    return ((Array.isArray(v) ? v[0] : v) ?? "").trim();
  };
  const ignored: string[] = [];
  const date = (k: string, fallback: string) => {
    const v = one(k);
    if (isDate(v)) return v;
    if (v) ignored.push(k);
    return fallback;
  };
  const from = date("from", today.slice(0, 8) + "01");
  const to = date("to", today);
  return { client: one("client"), from, to, ignored };
}

export function filterInstallations<T extends ReportRow>(rows: T[], f: ReportFilter): T[] {
  return rows
    .filter((r) => (!f.client || r.client === f.client) && (!f.from || r.installedOn >= f.from) && (!f.to || r.installedOn <= f.to))
    .sort((a, b) => a.installedOn.localeCompare(b.installedOn) || a.client.localeCompare(b.client) || a.deviceName.localeCompare(b.deviceName));
}

function cell(v: string) {
  const guarded = /^[=+\-@\t\r]/.test(v) ? "'" + v : v;
  return /[",\r\n']/.test(guarded) ? `"${guarded.replace(/"/g, '""')}"` : guarded;
}

export function reportCsv(rows: ReportRow[]) {
  const head = "installed_on,client,device,endpoint,certificate,owner,certificate_expiry_replaced";
  const body = rows.map((r) => [r.installedOn, r.client, r.deviceName, r.endpoint, r.commonName, r.owner, r.cycle].map(cell).join(","));
  return [head, ...body].join("\r\n") + "\r\n";
}
