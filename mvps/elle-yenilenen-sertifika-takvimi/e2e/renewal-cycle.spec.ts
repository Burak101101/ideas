import { expect, test } from "@playwright/test";
import { addCert, addDevice, uniq } from "./helpers";
import { makeCert, serve } from "../tests/tls-helper";

// Review Ö1: in a renewal window, the certificate that was "expected" last cycle is the one being replaced.
test("open window: old certificate is flagged, replacement fingerprint confirms the new one, completion rolls it over", async ({ page }) => {
  const oldCert = makeCert("old.local.test", 9);
  const newCert = makeCert("new.local.test", 120);
  const a = await serve(oldCert);
  const b = await serve(newCert);
  try {
    const cn = uniq("cycle") + ".local.test";
    // the certificate in use is the old one, and its renewal window is open
    await addCert(page, { cn, expires: oldCert.notAfter, fingerprint: oldCert.fingerprint });
    await addDevice(page, { client: "Local", name: "Not yet swapped", host: "127.0.0.1", port: String(a.port) });
    await addDevice(page, { client: "Local", name: "Already swapped", host: "127.0.0.1", port: String(b.port) });

    await page.goto("/");
    const sec = page.getByRole("region", { name: `Tasks for ${cn}` });
    const rowA = sec.getByRole("listitem").filter({ hasText: "Not yet swapped" });
    const rowB = sec.getByRole("listitem").filter({ hasText: "Already swapped" });

    await rowA.getByRole("button", { name: "Verify" }).click();
    await expect(rowA.getByText("Serving old certificate")).toBeVisible();
    await expect(rowA.getByTestId("check-reason")).toHaveText("Still serving the certificate being replaced.");

    // newer certificate but no replacement fingerprint recorded yet → not confirmed, asks for it
    await rowB.getByRole("button", { name: "Verify" }).click();
    await expect(rowB.getByText("Not confirmed")).toBeVisible();
    await expect(rowB.getByTestId("check-reason")).toContainText("Enter the new certificate's fingerprint");

    // record the replacement fingerprint on the task card → verdicts update without re-checking
    const fpForm = sec.getByRole("form", { name: `Replacement fingerprint for ${cn}` });
    await fpForm.getByLabel("Replacement certificate").fill(newCert.fingerprint);
    await fpForm.getByRole("button", { name: "Save fingerprint" }).click();
    await expect(fpForm.getByRole("status")).toContainText("Replacement fingerprint saved.");
    await expect(rowB.getByText("Serving expected certificate")).toBeVisible();
    await expect(rowB.getByTestId("check-reason")).toHaveText("Serving the new certificate.");
    await expect(rowA.getByText("Serving old certificate")).toBeVisible();

    // complete the renewal: the fingerprint is prefilled and becomes the certificate in use
    await sec.getByText("Complete renewal (enter").click();
    const done = sec.getByRole("form", { name: `Complete renewal of ${cn}` });
    await expect(done.getByLabel("New SHA-256 fingerprint")).toHaveValue(newCert.fingerprint);
    await done.getByLabel("New certificate expires on").fill(newCert.notAfter);
    await done.getByRole("button", { name: "Complete renewal" }).click();
    await expect(sec).toHaveCount(0);

    await page.goto("/certificates");
    await page.getByRole("link", { name: cn }).click();
    await expect(page.getByText(`In use: ${newCert.fingerprint}`)).toBeVisible();
    await expect(page.getByText("Replacement:")).toHaveCount(0);
    const devices = page.getByRole("region", { name: "Devices" });
    await expect(devices.getByRole("listitem").filter({ hasText: "Already swapped" }).getByText("Serving expected certificate")).toBeVisible();
    await expect(devices.getByRole("listitem").filter({ hasText: "Not yet swapped" }).getByText("Serving old certificate")).toBeVisible();
  } finally {
    await a.close();
    await b.close();
  }
});
