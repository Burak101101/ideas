import { describe, expect, it } from "vitest";
import { filterInstallations, readFilter, reportCsv } from "@/lib/report";

const rows = [
  { installedOn: "2026-12-01", client: "Acme", deviceName: "Printer", endpoint: "10.0.0.5:443", commonName: "print.acme.test", owner: "Ali", cycle: "2026-12-20" },
  { installedOn: "2026-12-10", client: "Acme", deviceName: "=cmd|calc", endpoint: "", commonName: "vpn.acme.test", owner: "Ayşe, Jr", cycle: "2026-12-20" },
  { installedOn: "2026-12-10", client: "Beta", deviceName: "NAS", endpoint: "", commonName: "nas.beta.test", owner: "", cycle: "2027-01-01" },
  { installedOn: "2027-01-05", client: "Acme", deviceName: "Switch", endpoint: "", commonName: "sw.acme.test", owner: "", cycle: "2027-01-01" },
];

describe("report", () => {
  it("filters by client and inclusive date range, sorted by date", () => {
    const r = filterInstallations(rows, { client: "Acme", from: "2026-12-01", to: "2026-12-31" });
    expect(r.map((x) => x.deviceName)).toEqual(["Printer", "=cmd|calc"]);
    expect(filterInstallations(rows, { client: "", from: "2026-12-01", to: "2027-12-31" })).toHaveLength(4);
  });
  it("writes CSV with header, quoting and formula guard", () => {
    const csv = reportCsv(filterInstallations(rows, { client: "Acme", from: "2026-12-01", to: "2026-12-31" }));
    const lines = csv.trim().split("\r\n");
    expect(lines[0]).toBe("installed_on,client,device,endpoint,certificate,owner,certificate_expiry_replaced");
    expect(lines).toHaveLength(3);
    expect(lines[2]).toContain(`"'=cmd|calc"`);
    expect(lines[2]).toContain(`"Ayşe, Jr"`);
  });
});

describe("readFilter (review Y3)", () => {
  it("falls back to this month and names the ignored parameters", () => {
    const f = readFilter({ from: "garbage", to: "x", client: "Acme" }, "2026-12-14");
    expect(f).toMatchObject({ client: "Acme", from: "2026-12-01", to: "2026-12-14", ignored: ["from", "to"] });
  });
  it("accepts valid dates and empty values silently", () => {
    expect(readFilter({ from: "2026-11-01", to: "2026-11-30" }, "2026-12-14")).toMatchObject({ from: "2026-11-01", to: "2026-11-30", ignored: [] });
    expect(readFilter({ from: "" }, "2026-12-14").ignored).toEqual([]);
  });
  it("rejects impossible calendar dates", () => expect(readFilter({ to: "2026-02-30" }, "2026-12-14").ignored).toEqual(["to"]));
});
