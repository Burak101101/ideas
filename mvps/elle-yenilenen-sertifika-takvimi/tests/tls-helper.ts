import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { X509Certificate } from "node:crypto";
import tls from "node:tls";

/** Throwaway self-signed certificate made with openssl at test time (nothing is committed). */
export function makeCert(cn: string, days: number) {
  const dir = mkdtempSync(join(tmpdir(), "cert-"));
  try {
    execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", join(dir, "k.pem"), "-out", join(dir, "c.pem"), "-days", String(days), "-subj", `/CN=${cn}`], { stdio: "ignore" });
    const cert = readFileSync(join(dir, "c.pem"));
    const key = readFileSync(join(dir, "k.pem"));
    const x = new X509Certificate(cert);
    return { cert, key, fingerprint: x.fingerprint256, notAfter: new Date(x.validTo).toISOString().slice(0, 10) };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

export function serve(c: { cert: Buffer; key: Buffer }) {
  return new Promise<{ port: number; close: () => Promise<void> }>((resolve) => {
    const server = tls.createServer({ cert: c.cert, key: c.key }, (s) => s.end());
    server.listen(0, "127.0.0.1", () => {
      const port = (server.address() as { port: number }).port;
      resolve({ port, close: () => new Promise((r) => server.close(() => r())) });
    });
  });
}
