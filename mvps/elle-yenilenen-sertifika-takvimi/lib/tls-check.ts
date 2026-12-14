import tls from "node:tls";
import { isIP } from "node:net";

export type Served =
  | { ok: true; notAfter: string; fingerprint: string; subject: string; issuer: string }
  | { ok: false; error: string };

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

/**
 * Connects to host:port and reads the leaf certificate the endpoint presents.
 * Certificates are not trusted or validated here (devices often use private CAs) — we only read them.
 */
export function fetchServedCert(host: string, port: number, timeoutMs = 8000): Promise<Served> {
  return new Promise((resolve) => {
    let done = false;
    const finish = (r: Served) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      socket.destroy();
      resolve(r);
    };
    const socket = tls.connect({ host, port, servername: isIP(host) ? undefined : host, rejectUnauthorized: false }, () => {
      const c = socket.getPeerCertificate();
      if (!c || !c.valid_to) return finish({ ok: false, error: "The endpoint did not present a certificate." });
      finish({
        ok: true,
        notAfter: new Date(c.valid_to).toISOString().slice(0, 10),
        fingerprint: (c.fingerprint256 ?? "").replace(/:/g, "").toUpperCase(),
        subject: first(c.subject?.CN),
        issuer: first(c.issuer?.CN) || first(c.issuer?.O),
      });
    });
    const timer = setTimeout(() => finish({ ok: false, error: `No TLS answer within ${Math.round(timeoutMs / 1000) || 1} s.` }), timeoutMs);
    socket.on("error", (e: NodeJS.ErrnoException) => finish({ ok: false, error: e.code ? `${e.code}: ${e.message}` : e.message }));
  });
}
