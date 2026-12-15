import { isDate } from "./dates";
import { normalizeFingerprint } from "./fingerprint";
import { isLifetimeRule, type LifetimeRule } from "./rules";
import { parseEndpoint } from "./endpoint";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };
type Input = Record<string, string | undefined>;
const s = (v: string | undefined) => (v ?? "").trim();

export type CertData = {
  commonName: string;
  expiresOn: string;
  dcvOn: string | null;
  lifetimeRule: LifetimeRule;
  windowDays: number;
  currentFingerprint: string;
  newFingerprint: string;
  notes: string;
};

export function parseCertForm(f: Input, today: string): Result<CertData> {
  const commonName = s(f.commonName);
  if (!commonName) return { ok: false, error: "Enter the certificate name (common name)." };
  if (commonName.length > 253) return { ok: false, error: "Certificate name is too long." };
  const expiresOn = s(f.expiresOn);
  if (!isDate(expiresOn)) return { ok: false, error: "Enter a valid expiry date." };
  const dcvRaw = s(f.dcvOn);
  if (dcvRaw && !isDate(dcvRaw)) return { ok: false, error: "Enter a valid DCV date or leave it empty." };
  if (dcvRaw && dcvRaw > today) return { ok: false, error: "The last DCV date cannot be in the future." };
  const lifetimeRule = s(f.lifetimeRule) || "auto";
  if (!isLifetimeRule(lifetimeRule)) return { ok: false, error: "Choose a lifetime rule." };
  const windowDays = Number(s(f.windowDays) || "30");
  if (!Number.isInteger(windowDays) || windowDays < 1 || windowDays > 180) return { ok: false, error: "Renewal window must be 1–180 days." };
  const currentFingerprint = normalizeFingerprint(s(f.currentFingerprint));
  if (currentFingerprint === null) return { ok: false, error: "Fingerprint of the certificate in use must be a SHA-256 fingerprint (64 hex characters)." };
  const newFingerprint = normalizeFingerprint(s(f.newFingerprint));
  if (newFingerprint === null) return { ok: false, error: "Fingerprint of the replacement certificate must be a SHA-256 fingerprint (64 hex characters)." };
  if (newFingerprint && newFingerprint === currentFingerprint) return { ok: false, error: "The replacement certificate's fingerprint must differ from the certificate in use." };
  const notes = s(f.notes);
  if (notes.length > 2000) return { ok: false, error: "Notes are too long (max 2000 characters)." };
  return { ok: true, data: { commonName, expiresOn, dcvOn: dcvRaw || null, lifetimeRule, windowDays, currentFingerprint, newFingerprint, notes } };
}

export type DeviceData = { client: string; name: string; host: string; port: number; steps: string; owner: string };

export function parseDeviceForm(f: Input): Result<DeviceData> {
  const client = s(f.client);
  const name = s(f.name);
  if (!client) return { ok: false, error: "Enter the client." };
  if (!name) return { ok: false, error: "Enter the device name." };
  if (client.length > 100 || name.length > 100) return { ok: false, error: "Client and device name: max 100 characters." };
  const ep = parseEndpoint(s(f.host), s(f.port));
  if (!ep) return { ok: false, error: "Enter a host name or IP address (optionally host:port) and a port between 1 and 65535." };
  const steps = (f.steps ?? "").trim();
  if (steps.length > 5000) return { ok: false, error: "Installation steps are too long (max 5000 characters)." };
  const owner = s(f.owner);
  if (owner.length > 100) return { ok: false, error: "Owner: max 100 characters." };
  return { ok: true, data: { client, name, host: ep.host, port: ep.port, steps, owner } };
}
