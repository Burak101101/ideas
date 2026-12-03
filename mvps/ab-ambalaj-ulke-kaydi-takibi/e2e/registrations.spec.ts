import { expect, test } from "@playwright/test";
import { open, selectCountries, setupAcceptance, rowValues } from "./helpers";

test("missing badge shows for FR without number, not for DE; data survives reload", async ({ page }) => {
  await open(page);
  await selectCountries(page, ["Germany", "France"]);
  await setupAcceptance(page);
  await page.getByLabel("Registration number for Germany").fill("DE1234567890123");
  await page.getByLabel("Registered on (DE)").fill("2026-09-01");
  await page.getByLabel("Authorised representative (DE)").fill("Muster Rep GmbH");
  const de = page.getByRole("listitem", { name: "Germany registration" });
  const fr = page.getByRole("listitem", { name: "France registration" });
  await expect(fr.getByText("missing", { exact: true })).toBeVisible();
  await expect(de.getByText("missing", { exact: true })).toHaveCount(0);
  await expect(de.getByText("registered", { exact: true })).toBeVisible();

  await page.reload();
  await expect(page.getByLabel("Registration number for Germany")).toHaveValue("DE1234567890123");
  await expect(page.getByLabel("Registered on (DE)")).toHaveValue("2026-09-01");
  await expect(page.getByLabel("Authorised representative (DE)")).toHaveValue("Muster Rep GmbH");
  await expect(page.getByRole("listitem", { name: "France registration" }).getByText("missing", { exact: true })).toBeVisible();
  await expect(page.getByRole("checkbox", { name: /^France/ })).toBeChecked();
  expect(await rowValues(page, "Germany")).toEqual(["240", "20", "300", "0", "560"]);
});
