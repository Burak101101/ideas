import { db } from "./db";
import type { CheckInfo } from "@/app/components/device-check";

export const certsWithDevices = () =>
  db.certificate.findMany({ include: { devices: { orderBy: [{ client: "asc" }, { name: "asc" }] }, installations: true }, orderBy: [{ expiresOn: "asc" }, { id: "asc" }] });

export type CertFull = Awaited<ReturnType<typeof certsWithDevices>>[number];

export async function clientNames() {
  const rows = await db.device.findMany({ distinct: ["client"], select: { client: true }, orderBy: { client: "asc" } });
  return rows.map((r) => r.client);
}

export function checkInfo(d: CertFull["devices"][number], expected: string): CheckInfo {
  return {
    id: d.id,
    name: d.name,
    host: d.host,
    checkedAt: d.checkedAt ? d.checkedAt.toISOString().slice(0, 16).replace("T", " ") + " UTC" : null,
    checkStatus: d.checkStatus,
    checkNotAfter: d.checkNotAfter,
    checkFingerprint: d.checkFingerprint,
    checkSubject: d.checkSubject,
    checkError: d.checkError,
    expected,
  };
}
