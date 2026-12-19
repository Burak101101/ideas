import type { Claim } from "./claim";
import { diffDays } from "./dates";
import { claimsFrom } from "./storage";
import type { Result } from "./validate";

export const BACKUP_APP = "holdback-ledger";
export const LAST_BACKUP_KEY = "holdback-tracker:last-backup";
/** Remind the user to download a fresh backup after this many days. */
export const BACKUP_REMIND_DAYS = 30;

export const backupJson = (claims: Claim[], today: string) =>
  JSON.stringify({ app: BACKUP_APP, v: 1, exportedAt: today, claims });

export const backupFileName = (today: string) => `holdback-ledger-backup-${today}.json`;

export function readBackup(raw: string): Result<Claim[]> {
  let data: any;
  try { data = JSON.parse(raw); } catch { return { ok: false, error: "This file is not a Holdback Ledger backup (not valid JSON)." }; }
  if (data?.app !== BACKUP_APP || !Array.isArray(data?.claims)) return { ok: false, error: "This file is not a Holdback Ledger backup." };
  const claims = claimsFrom(data);
  return claims.length ? { ok: true, value: claims } : { ok: false, error: "The backup file contains no valid claims." };
}

/** Restored claims replace existing ones with the same id; others are added at the end. */
export function mergeBackup(existing: Claim[], restored: Claim[]) {
  const byId = new Map(restored.map((c) => [c.id, c]));
  const claims = existing.map((c) => byId.get(c.id) ?? c);
  const known = new Set(existing.map((c) => c.id));
  const added = restored.filter((c) => !known.has(c.id));
  return { claims: [...claims, ...added], added: added.length, replaced: restored.length - added.length };
}

export const backupStale = (last: string | null, claimCount: number, today: string) =>
  claimCount > 0 && (last === null || diffDays(last, today) > BACKUP_REMIND_DAYS);
