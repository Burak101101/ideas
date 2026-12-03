import { expect, test } from "@playwright/test";
import { open, selectCountries } from "./helpers";

test("selecting DE, FR, ES and IT shows registry, frequency, representative and a source link for each", async ({ page }) => {
  await open(page);
  await selectCountries(page, ["Germany", "France", "Spain", "Italy"]);
  for (const name of ["Germany", "France", "Spain", "Italy"]) {
    const card = page.getByRole("article", { name: `${name} rules` });
    await expect(card).toBeVisible();
    await expect(card.getByText("Registration body", { exact: true })).toBeVisible();
    await expect(card.getByTestId("frequency")).toHaveText(/Monthly|Quarterly|Annual/);
    await expect(card.getByText("Authorised representative", { exact: true })).toBeVisible();
    const link = card.getByRole("link").first();
    await expect(link).toHaveAttribute("href", /^https:\/\//);
    await expect(link).toHaveAttribute("target", "_blank");
  }
  await expect(page.getByRole("article", { name: "Germany rules" })).toContainText("Required if you are not established there");
});

test("unticking a country hides its card", async ({ page }) => {
  await open(page);
  await selectCountries(page, ["Germany"]);
  await expect(page.getByRole("article", { name: "Germany rules" })).toBeVisible();
  await page.getByRole("checkbox", { name: /^Germany/ }).uncheck();
  await expect(page.getByRole("article", { name: "Germany rules" })).toHaveCount(0);
});
