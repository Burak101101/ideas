import { expect, test } from "@playwright/test";
import { addCert, addDevice, uniq } from "./helpers";

test("certificate with two devices persists; a device can be edited and deleted", async ({ page }) => {
  const cn = uniq("vpn") + ".acme.test";
  await addCert(page, { cn, expires: "2027-05-01", dcv: "2026-12-01" });
  await addDevice(page, { client: "Acme", name: "Firewall", host: "fw.acme.test", owner: "Ali", steps: "1. Upload PFX\n2. Reboot" });
  await addDevice(page, { client: "Acme", name: "Printer", host: "10.0.0.5:8443" });

  await page.reload();
  const devices = page.getByRole("region", { name: "Devices" });
  await expect(devices.getByText("Firewall")).toBeVisible();
  await expect(devices.getByText("10.0.0.5:8443")).toBeVisible();
  await expect(devices.getByRole("listitem").filter({ hasText: "Firewall" })).toContainText("2. Reboot");

  // edit the printer
  const printer = devices.getByRole("listitem").filter({ hasText: "Printer" });
  await printer.getByText("Edit device").click();
  const ef = page.getByRole("form", { name: "Edit Printer" });
  await ef.getByLabel("Device name").fill("Label printer");
  await ef.getByLabel("Owner").fill("Ayşe");
  await ef.getByRole("button", { name: "Save device" }).click();
  await expect(devices.getByRole("status").filter({ hasText: "Device saved." })).toBeVisible();
  await page.reload();
  await expect(devices.getByText("Label printer")).toBeVisible();
  await expect(devices.getByText("owner Ayşe")).toBeVisible();

  // delete the firewall
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete Firewall" }).click();
  await expect(devices.getByText("Firewall")).toHaveCount(0);
  await page.reload();
  await expect(devices.getByText("Firewall")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Devices with manual installation (1)" })).toBeVisible();

  // listed on the certificates page
  await page.goto("/certificates");
  await expect(page.getByRole("link", { name: cn })).toBeVisible();
});

test("validation errors keep the typed values", async ({ page }) => {
  await page.goto("/certificates");
  const f = page.getByRole("form", { name: "Add certificate" });
  await f.getByLabel("Certificate name").fill("bad.example.test");
  await f.getByLabel("Expires on").fill("2027-05-01");
  await f.getByLabel("fingerprint of the certificate in use").fill("abc123");
  await f.getByRole("button", { name: "Add certificate" }).click();
  await expect(f.getByRole("alert")).toContainText("SHA-256");
  await expect(f.getByLabel("Certificate name")).toHaveValue("bad.example.test");
});

test("certificate can be edited and deleted", async ({ page }) => {
  const cn = uniq("del") + ".acme.test";
  await addCert(page, { cn, expires: "2027-05-01" });
  const f = page.getByRole("form", { name: "Edit certificate" });
  await f.getByLabel("Expires on").fill("2027-06-01");
  await f.getByRole("button", { name: "Save certificate" }).click();
  await expect(f.getByRole("status")).toContainText("Certificate saved.");
  await page.reload();
  await expect(page.getByText("Expires 2027-06-01")).toBeVisible();
  page.once("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Delete certificate" }).click();
  await expect(page).toHaveURL(/\/certificates$/);
  await expect(page.getByRole("link", { name: cn })).toHaveCount(0);
});
