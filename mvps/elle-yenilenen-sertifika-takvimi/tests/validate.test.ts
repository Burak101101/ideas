import { describe, expect, it } from "vitest";
import { parseCertForm, parseDeviceForm } from "@/lib/validate";

const ok = { commonName: "vpn.acme.test", expiresOn: "2027-02-01", dcvOn: "2026-12-01", lifetimeRule: "auto", windowDays: "30", currentFingerprint: "", newFingerprint: "", notes: "" };

describe("parseCertForm", () => {
  it("accepts a valid certificate", () => {
    const r = parseCertForm(ok, "2026-12-14");
    expect(r.ok && r.data).toMatchObject({ commonName: "vpn.acme.test", expiresOn: "2027-02-01", dcvOn: "2026-12-01", windowDays: 30 });
  });
  it("DCV date is optional but cannot be in the future", () => {
    const empty = parseCertForm({ ...ok, dcvOn: "" }, "2026-12-14");
    expect(empty.ok && empty.data.dcvOn).toBeNull();
    expect(parseCertForm({ ...ok, dcvOn: "2027-01-01" }, "2026-12-14")).toMatchObject({ ok: false });
  });
  it("rejects missing name, bad date, bad window, bad fingerprint", () => {
    expect(parseCertForm({ ...ok, commonName: " " }, "2026-12-14")).toMatchObject({ ok: false, error: expect.stringContaining("name") });
    expect(parseCertForm({ ...ok, expiresOn: "2027-02-30" }, "2026-12-14")).toMatchObject({ ok: false });
    expect(parseCertForm({ ...ok, windowDays: "0" }, "2026-12-14")).toMatchObject({ ok: false });
    expect(parseCertForm({ ...ok, currentFingerprint: "abc" }, "2026-12-14")).toMatchObject({ ok: false, error: expect.stringContaining("SHA-256") });
    expect(parseCertForm({ ...ok, newFingerprint: "abc" }, "2026-12-14")).toMatchObject({ ok: false, error: expect.stringContaining("SHA-256") });
    expect(parseCertForm({ ...ok, currentFingerprint: "AB".repeat(32), newFingerprint: "ab".repeat(32) }, "2026-12-14")).toMatchObject({ ok: false, error: expect.stringContaining("differ") });
    expect(parseCertForm({ ...ok, currentFingerprint: "AB".repeat(32), newFingerprint: "CD".repeat(32) }, "2026-12-14")).toMatchObject({ ok: true, data: { currentFingerprint: "AB".repeat(32), newFingerprint: "CD".repeat(32) } });
    expect(parseCertForm({ ...ok, lifetimeRule: "365" }, "2026-12-14")).toMatchObject({ ok: false });
  });
});

describe("parseDeviceForm", () => {
  const dev = { client: "Acme", name: "Printer", host: "10.0.0.5:8443", port: "", steps: "1. Log in", owner: "Ali" };
  it("accepts and splits host:port", () => {
    const r = parseDeviceForm(dev);
    expect(r.ok && r.data).toMatchObject({ client: "Acme", name: "Printer", host: "10.0.0.5", port: 8443 });
  });
  it("host is optional", () => {
    const r = parseDeviceForm({ ...dev, host: "" });
    expect(r.ok && r.data).toMatchObject({ host: "", port: 443 });
  });
  it("requires client and device name, valid host", () => {
    expect(parseDeviceForm({ ...dev, client: "" })).toMatchObject({ ok: false });
    expect(parseDeviceForm({ ...dev, name: "" })).toMatchObject({ ok: false });
    expect(parseDeviceForm({ ...dev, host: "not a host" })).toMatchObject({ ok: false });
  });
});
