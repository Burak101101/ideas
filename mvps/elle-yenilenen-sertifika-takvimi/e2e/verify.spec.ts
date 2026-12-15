import { expect, test } from "@playwright/test";
import { addCert, addDevice, uniq } from "./helpers";
import { makeCert, serve } from "../tests/tls-helper";

test("verify reads expiry and fingerprint from host:port and flags an old certificate", async ({ page }) => {
  const served = makeCert("device.local.test", 120);
  const srv = await serve(served);
  try {
    const cn = uniq("dev") + ".local.test";
    await addCert(page, { cn, expires: "2027-05-01", fingerprint: "AA".repeat(32) });
    await addDevice(page, { client: "Local", name: "Old appliance", host: "127.0.0.1", port: String(srv.port) });
    const item = page.getByRole("region", { name: "Devices" }).getByRole("listitem").filter({ hasText: "Old appliance" });
    await item.getByRole("button", { name: "Verify" }).click();
    await expect(item.getByText("Serving old certificate")).toBeVisible();
    await expect(item.getByTestId("served-expiry")).toHaveText(served.notAfter);
    await expect(item.getByTestId("served-fingerprint")).toHaveText(served.fingerprint);

    // record what is served as the certificate in use → match (window not open)
    const f = page.getByRole("form", { name: "Edit certificate" });
    await f.getByLabel("fingerprint of the certificate in use").fill(served.fingerprint);
    await f.getByRole("button", { name: "Save certificate" }).click();
    await expect(f.getByRole("status")).toContainText("Certificate saved.");
    await item.getByRole("button", { name: "Verify" }).click();
    await expect(item.getByText("Serving expected certificate")).toBeVisible();
  } finally {
    await srv.close();
  }
});

test("verify shows a readable error when nothing listens", async ({ page }) => {
  const cn = uniq("down") + ".local.test";
  await addCert(page, { cn, expires: "2027-05-01" });
  await addDevice(page, { client: "Local", name: "Offline box", host: "127.0.0.1", port: "1" });
  const item = page.getByRole("region", { name: "Devices" }).getByRole("listitem").filter({ hasText: "Offline box" });
  await item.getByRole("button", { name: "Verify" }).click();
  await expect(item.getByRole("alert")).toContainText("Could not read the certificate");
  await expect(item.getByText(/Last check failed/)).toBeVisible();
});

test("public site (example.com:443) — only with E2E_ONLINE=1", async ({ page }) => {
  test.skip(!process.env.E2E_ONLINE, "needs outbound TLS");
  const cn = uniq("example") + ".test";
  await addCert(page, { cn, expires: "2027-05-01", fingerprint: "BB".repeat(32) });
  await addDevice(page, { client: "Web", name: "Public site", host: "example.com:443" });
  const item = page.getByRole("region", { name: "Devices" }).getByRole("listitem").filter({ hasText: "Public site" });
  await item.getByRole("button", { name: "Verify" }).click();
  await expect(item.getByText("Serving old certificate")).toBeVisible({ timeout: 15_000 });
  await expect(item.getByTestId("served-expiry")).toHaveText(/^\d{4}-\d{2}-\d{2}$/);
});
