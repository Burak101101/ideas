"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { isDate, today } from "@/lib/dates";
import { parseCertForm, parseDeviceForm } from "@/lib/validate";
import { fetchServedCert } from "@/lib/tls-check";
import { judgeServed, normalizeFingerprint } from "@/lib/fingerprint";
import { showEndpoint } from "@/lib/endpoint";

export type FormState = { ok?: string; error?: string; details?: string[]; values?: Record<string, string>; n?: number };

const CERT_FIELDS = ["commonName", "expiresOn", "dcvOn", "lifetimeRule", "windowDays", "currentFingerprint", "newFingerprint", "notes"];
const DEVICE_FIELDS = ["client", "name", "host", "port", "steps", "owner"];
const pick = (fd: FormData, keys: string[]) => Object.fromEntries(keys.map((k) => [k, String(fd.get(k) ?? "")]));
const idOf = (fd: FormData, key = "id") => {
  const n = Number(fd.get(key));
  return Number.isInteger(n) && n > 0 ? n : null;
};

function refresh() {
  for (const p of ["/", "/certificates", "/calendar", "/report"]) revalidatePath(p);
  revalidatePath("/certificates/[id]", "page");
}

export async function createCert(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const values = pick(fd, CERT_FIELDS);
  const r = parseCertForm(values, today());
  if (!r.ok) return { error: r.error, values, n };
  const c = await db.certificate.create({ data: r.data });
  refresh();
  redirect(`/certificates/${c.id}?added=1`);
}

export async function updateCert(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const id = idOf(fd);
  const values = pick(fd, CERT_FIELDS);
  if (!id) return { error: "Unknown certificate.", values, n };
  const r = parseCertForm(values, today());
  if (!r.ok) return { error: r.error, values, n };
  await db.certificate.update({ where: { id }, data: r.data });
  refresh();
  return { ok: "Certificate saved.", n };
}

export async function deleteCert(fd: FormData) {
  const id = idOf(fd);
  if (id) await db.certificate.deleteMany({ where: { id } });
  refresh();
  redirect("/certificates");
}

export async function addDevice(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const certificateId = idOf(fd, "certificateId");
  const values = pick(fd, DEVICE_FIELDS);
  if (!certificateId || !(await db.certificate.findUnique({ where: { id: certificateId } }))) return { error: "Unknown certificate.", values, n };
  const r = parseDeviceForm(values);
  if (!r.ok) return { error: r.error, values, n };
  await db.device.create({ data: { ...r.data, certificateId } });
  refresh();
  return { ok: `Device “${r.data.name}” added.`, n };
}

export async function updateDevice(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const id = idOf(fd);
  const values = pick(fd, DEVICE_FIELDS);
  if (!id) return { error: "Unknown device.", values, n };
  const r = parseDeviceForm(values);
  if (!r.ok) return { error: r.error, values, n };
  const before = await db.device.findUnique({ where: { id } });
  if (!before) return { error: "This device no longer exists.", values, n };
  const endpointChanged = before.host !== r.data.host || before.port !== r.data.port;
  await db.device.update({
    where: { id },
    data: { ...r.data, ...(endpointChanged ? { checkedAt: null, checkStatus: null, checkNotAfter: null, checkFingerprint: null, checkSubject: null, checkError: null } : {}) },
  });
  refresh();
  return { ok: "Device saved.", n };
}

export async function deleteDevice(fd: FormData) {
  const id = idOf(fd);
  if (id) await db.device.deleteMany({ where: { id } });
  refresh();
}

export async function markInstalled(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const id = idOf(fd);
  const installedOn = String(fd.get("installedOn") ?? "");
  const t = today();
  if (!isDate(installedOn)) return { error: "Enter the installation date.", n };
  if (installedOn > t) return { error: "The installation date cannot be in the future.", n };
  const d = id ? await db.device.findUnique({ where: { id }, include: { certificate: true } }) : null;
  if (!d) return { error: "This device no longer exists.", n };
  await db.installation.upsert({
    where: { deviceId_cycle: { deviceId: d.id, cycle: d.certificate.expiresOn } },
    create: {
      certificateId: d.certificateId,
      deviceId: d.id,
      cycle: d.certificate.expiresOn,
      installedOn,
      client: d.client,
      deviceName: d.name,
      endpoint: showEndpoint(d.host, d.port),
      commonName: d.certificate.commonName,
      owner: d.owner,
    },
    update: { installedOn },
  });
  refresh();
  return { ok: "Marked as installed.", n };
}

export async function undoInstalled(fd: FormData) {
  const id = idOf(fd);
  if (id) await db.installation.deleteMany({ where: { id } });
  refresh();
}

export async function verifyDevice(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const id = idOf(fd);
  const d = id ? await db.device.findUnique({ where: { id }, include: { certificate: true } }) : null;
  if (!d) return { error: "This device no longer exists.", n };
  if (!d.host) return { error: "Add a host (and port) to this device first.", n };
  const r = await fetchServedCert(d.host, d.port);
  const checkedAt = new Date();
  if (!r.ok) {
    await db.device.update({ where: { id: d.id }, data: { checkedAt, checkStatus: "error", checkError: r.error, checkNotAfter: null, checkFingerprint: null, checkSubject: null } });
    refresh();
    return { error: `Could not read the certificate: ${r.error}`, n };
  }
  await db.device.update({
    where: { id: d.id },
    data: { checkedAt, checkStatus: "ok", checkError: null, checkNotAfter: r.notAfter, checkFingerprint: r.fingerprint, checkSubject: r.subject },
  });
  refresh();
  const v = judgeServed(d.certificate, { fingerprint: r.fingerprint, notAfter: r.notAfter }, today());
  return { ok: `Certificate read. ${v.reason}`, n };
}

export async function completeRenewal(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const id = idOf(fd);
  const values = pick(fd, ["newExpiresOn", "newDcvOn", "newFingerprint"]);
  const c = id ? await db.certificate.findUnique({ where: { id } }) : null;
  if (!c) return { error: "Unknown certificate.", values, n };
  const t = today();
  if (!isDate(values.newExpiresOn)) return { error: "Enter the expiry date of the new certificate.", values, n };
  if (values.newExpiresOn <= c.expiresOn) return { error: `The new expiry must be later than the current one (${c.expiresOn}).`, values, n };
  if (values.newDcvOn && (!isDate(values.newDcvOn) || values.newDcvOn > t)) return { error: "Enter a valid DCV date (not in the future) or leave it empty.", values, n };
  const fp = normalizeFingerprint(values.newFingerprint);
  if (fp === null) return { error: "Fingerprint must be a SHA-256 fingerprint (64 hex characters).", values, n };
  // The replacement becomes the certificate in use; the next cycle starts without a "new" fingerprint,
  // so the old one can never again be taken for the certificate to install (review Ö1).
  await db.certificate.update({
    where: { id: c.id },
    data: { expiresOn: values.newExpiresOn, ...(values.newDcvOn ? { dcvOn: values.newDcvOn } : {}), currentFingerprint: fp || c.newFingerprint, newFingerprint: "" },
  });
  refresh();
  return { ok: `Renewal recorded. Next expiry: ${values.newExpiresOn}.`, n };
}

export async function setNewFingerprint(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const id = idOf(fd);
  const values = pick(fd, ["newFingerprint"]);
  const c = id ? await db.certificate.findUnique({ where: { id } }) : null;
  if (!c) return { error: "Unknown certificate.", values, n };
  const fp = normalizeFingerprint(values.newFingerprint);
  if (!fp) return { error: "Enter the replacement certificate's SHA-256 fingerprint (64 hex characters).", values, n };
  if (fp === c.currentFingerprint) return { error: "That is the fingerprint of the certificate being replaced.", values, n };
  await db.certificate.update({ where: { id: c.id }, data: { newFingerprint: fp } });
  refresh();
  return { ok: "Replacement fingerprint saved. “Verify” now checks devices against it.", n };
}
