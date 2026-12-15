import { expect, type Page } from "@playwright/test";

/** The e2e server runs with APP_TODAY=2026-12-14 (see playwright.config.ts). */
export const TODAY = "2026-12-14";

export function addDays(s: string, n: number) {
  const d = new Date(s + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

let seq = 0;
export const uniq = (p: string) => `${p}-${Date.now().toString(36)}${(seq++).toString(36)}`;

export async function addCert(page: Page, o: { cn: string; expires: string; dcv?: string; fingerprint?: string }) {
  await page.goto("/certificates");
  const f = page.getByRole("form", { name: "Add certificate" });
  await f.getByLabel("Certificate name").fill(o.cn);
  await f.getByLabel("Expires on").fill(o.expires);
  if (o.dcv) await f.getByLabel("Last domain validation").fill(o.dcv);
  if (o.fingerprint) await f.getByLabel("fingerprint of the certificate in use").fill(o.fingerprint);
  await f.getByRole("button", { name: "Add certificate" }).click();
  await expect(page.getByRole("heading", { level: 1, name: o.cn })).toBeVisible();
  return page.url();
}

export async function addDevice(page: Page, o: { client: string; name: string; host?: string; port?: string; owner?: string; steps?: string }) {
  const f = page.getByRole("form", { name: "Add device" });
  await f.getByLabel("Client").fill(o.client);
  await f.getByLabel("Device name").fill(o.name);
  if (o.owner) await f.getByLabel("Owner").fill(o.owner);
  if (o.host) await f.getByLabel("Host").fill(o.host);
  if (o.port) await f.getByLabel("Port").fill(o.port);
  if (o.steps) await f.getByLabel("Installation steps").fill(o.steps);
  await f.getByRole("button", { name: "Add device" }).click();
  await expect(f.getByRole("status")).toContainText(`Device “${o.name}” added.`);
}
