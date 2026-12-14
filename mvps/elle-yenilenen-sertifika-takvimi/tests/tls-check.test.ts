import net from "node:net";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { fetchServedCert } from "@/lib/tls-check";
import { makeCert, serve } from "./tls-helper";

const c = makeCert("printer.example.test", 90);
let srv: Awaited<ReturnType<typeof serve>>;
beforeAll(async () => (srv = await serve(c)));
afterAll(() => srv.close());

describe("fetchServedCert", () => {
  it("reads expiry, fingerprint and subject of a self-signed certificate", async () => {
    const r = await fetchServedCert("127.0.0.1", srv.port);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.fingerprint).toBe(c.fingerprint.replace(/:/g, ""));
    expect(r.notAfter).toBe(c.notAfter);
    expect(r.subject).toBe("printer.example.test");
  });
  it("reports connection errors without throwing", async () => {
    const r = await fetchServedCert("127.0.0.1", 1, 2000);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/refused|ECONNREFUSED/i);
  });
  it("times out when the port accepts TCP but never speaks TLS", async () => {
    const silent = net.createServer(() => {});
    await new Promise<void>((r) => silent.listen(0, "127.0.0.1", () => r()));
    const port = (silent.address() as { port: number }).port;
    const r = await fetchServedCert("127.0.0.1", port, 300);
    silent.close();
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(/No TLS answer/);
  });
});
