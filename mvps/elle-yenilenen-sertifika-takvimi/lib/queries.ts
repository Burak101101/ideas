import { db } from "./db";
import type { CheckInfo } from "@/app/components/device-check";
import { judgeServed } from "./fingerprint";
import { windowOpen } from "./rules";

export const certsWithDevices = () =>
  db.certificate.findMany({ include: { devices: { orderBy: [{ client: "asc" }, { name: "asc" }] }, installations: true }, orderBy: [{ expiresOn: "asc" }, { id: "asc" }] });

export type CertFull = Awaited<ReturnType<typeof certsWithDevices>>[number];

export async function clientNames() {
  const rows = await db.device.findMany({ distinct: ["client"], select: { client: true }, orderBy: { client: "asc" } });
  return rows.map((r) => r.client);
}

type CertState = { currentFingerprint: string; newFingerprint: string; expiresOn: string; windowDays: number; lifetimeRule: string; dcvOn: string | null };

export function checkInfo(d: CertFull["devices"][number], c: CertState, today: string): CheckInfo {
  const read = d.checkStatus !== "error" && d.checkStatus !== null && d.checkNotAfter !== null && d.checkFingerprint !== null;
  const verdict = read ? judgeServed(c, { fingerprint: d.checkFingerprint!, notAfter: d.checkNotAfter! }, today) : null;
  return {
    id: d.id,
    name: d.name,
    host: d.host,
    checkedAt: d.checkedAt ? d.checkedAt.toISOString().slice(0, 16).replace("T", " ") + " UTC" : null,
    checkStatus: d.checkStatus === "error" ? "error" : verdict ? verdict.status : null,
    reason: verdict?.reason ?? null,
    checkNotAfter: d.checkNotAfter,
    checkFingerprint: d.checkFingerprint,
    checkSubject: d.checkSubject,
    checkError: d.checkError,
    expected: windowOpen(c, today) ? c.newFingerprint : c.currentFingerprint,
  };
}
