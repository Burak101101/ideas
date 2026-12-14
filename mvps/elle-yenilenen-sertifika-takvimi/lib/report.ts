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
