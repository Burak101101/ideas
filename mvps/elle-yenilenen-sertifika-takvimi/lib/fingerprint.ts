import { addDays } from "./dates";

/** SHA-256 fingerprints are stored as 64 upper-case hex chars. "" = not set, null = invalid. */
export function normalizeFingerprint(input: string): string | null {
  const s = input.trim();
  if (!s) return "";
  const body = s.includes("=") ? s.slice(s.lastIndexOf("=") + 1) : s;
  const hex = body.replace(/[\s:-]/g, "").toUpperCase();
  return /^[0-9A-F]{64}$/.test(hex) ? hex : null;
}

export const formatFingerprint = (hex: string) => hex.match(/.{2}/g)?.join(":") ?? hex;

export type Verdict = { status: "match" | "stale" | "read"; reason: string };

type CertState = {
  /** fingerprint of the certificate that expires on `expiresOn` (the one in use) */
  currentFingerprint: string;
  /** fingerprint of the replacement certificate for the open renewal window */
  newFingerprint: string;
  expiresOn: string;
  windowDays: number;
};

/**
 * Judge what a device serves against the certificate's state *today*.
 * Computed at render time, so a verdict never outlives the renewal cycle it was made in.
 */
export function judgeServed(c: CertState, served: { fingerprint: string; notAfter: string }, today: string): Verdict {
  const fp = normalizeFingerprint(served.fingerprint) ?? "";
  if (served.notAfter < today) return { status: "stale", reason: `The served certificate expired on ${served.notAfter}.` };
  if (c.newFingerprint && fp === c.newFingerprint) return { status: "match", reason: "Serving the new certificate." };
  const inWindow = today >= addDays(c.expiresOn, -Math.max(0, c.windowDays));
  if (inWindow) {
    if (c.currentFingerprint && fp === c.currentFingerprint) return { status: "stale", reason: "Still serving the certificate being replaced." };
    if (served.notAfter <= c.expiresOn)
      return { status: "stale", reason: `The served certificate expires on ${served.notAfter}, not later than the certificate being replaced (${c.expiresOn}).` };
    if (c.newFingerprint) return { status: "stale", reason: "Does not match the new certificate's fingerprint." };
    return { status: "read", reason: "Newer than the certificate being replaced. Enter the new certificate's fingerprint to confirm it is the right one." };
  }
  if (c.currentFingerprint) {
    return fp === c.currentFingerprint
      ? { status: "match", reason: "Serving the certificate in use." }
      : { status: "stale", reason: "Does not match the fingerprint of the certificate in use." };
  }
  return { status: "read", reason: "No fingerprint recorded to compare." };
}
