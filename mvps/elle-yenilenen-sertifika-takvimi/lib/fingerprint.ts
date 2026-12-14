/** SHA-256 fingerprints are stored as 64 upper-case hex chars. "" = not set, null = invalid. */
export function normalizeFingerprint(input: string): string | null {
  const s = input.trim();
  if (!s) return "";
  const body = s.includes("=") ? s.slice(s.lastIndexOf("=") + 1) : s;
  const hex = body.replace(/[\s:-]/g, "").toUpperCase();
  return /^[0-9A-F]{64}$/.test(hex) ? hex : null;
}

export const formatFingerprint = (hex: string) => hex.match(/.{2}/g)?.join(":") ?? hex;

export type CheckStatus = "match" | "stale" | "read" | "error";

export function compareServed(expected: string, served: string): Exclude<CheckStatus, "error"> {
  if (!expected) return "read";
  return normalizeFingerprint(served) === expected ? "match" : "stale";
}
