import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { confirmImport, open, statesTable, uploadCsv } from "./helpers";

const EXAMPLE = readFileSync("public/example-donations.csv", "utf8");

test("Ö2: New York below the limit says an exemption filing is due and can be tracked yearly", async ({ page }) => {
  await open(page);
  await uploadCsv(page, EXAMPLE, "example-donations.csv");
  await confirmImport(page);
  const nyRow = statesTable(page).getByRole("row").filter({ has: page.getByRole("rowheader", { name: /^New York/ }) });
  await expect(nyRow).toContainText("Below threshold — exemption filing required");
  await expect(nyRow).toContainText("To do: File the CHAR500 every year");
  await expect(nyRow.getByRole("link", { name: "Exemption filing source for New York" })).toHaveAttribute("href", /^https:\/\/pl\.ag\.ny\.gov\//);

  await page.getByLabel("Fiscal year ends in").selectOption({ label: "December" });
  await page.getByRole("checkbox", { name: "Track exemption filing in New York" }).check();
  await expect(page.getByRole("checkbox", { name: "Registered in New York" })).not.toBeChecked();
  const card = page.getByRole("listitem", { name: "New York", exact: true });
  await expect(card).toContainText("New York — exemption filing");
  await card.getByLabel("Exemption filed on").fill("2026-04-01");
  await expect(card).toContainText("Next exemption filing: 15 May 2027");
  const later = page.getByRole("region", { name: "Later" });
  await expect(later).toContainText("New York (exemption filing)");
  await expect(later).not.toContainText("Late fee");

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download .ics" }).click()]);
  const text = readFileSync((await dl.path())!, "utf8");
  expect(text).toContain("SUMMARY:Charity exemption filing due: New York");
  expect(text).toContain("DTSTART;VALUE=DATE:20270515");

  // Switching to "Registered" keeps the date and uses the registration wording; survives reload.
  await page.getByRole("checkbox", { name: "Registered in New York" }).check();
  await expect(page.getByRole("checkbox", { name: "Track exemption filing in New York" })).not.toBeChecked();
  await expect(card.getByLabel("Last registration or renewal filed")).toHaveValue("2026-04-01");
  await page.getByRole("checkbox", { name: "Track exemption filing in New York" }).check();
  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Track exemption filing in New York" })).toBeChecked();
});

test("Ö2: one-time exemption filings (Virginia) have no renewal date", async ({ page }) => {
  await open(page);
  await page.getByRole("checkbox", { name: "Track exemption filing in Virginia" }).check();
  const card = page.getByRole("listitem", { name: "Virginia", exact: true });
  await card.getByLabel("Exemption filed on").fill("2024-03-01");
  await expect(card).toContainText("One-time filing — no yearly renewal.");
  await expect(page.getByRole("region", { name: "One-time exemption filings done" })).toContainText("Virginia");
  await expect(page.getByRole("button", { name: "Download .ics" })).toBeDisabled();
});

test("Y3: month-name dates like \"Nov 3, 2026\" import", async ({ page }) => {
  await open(page);
  await uploadCsv(page, 'Date,Amount,State\n"Nov 3, 2026",100,NY\n3 Nov 2026,50,NY\n');
  await confirmImport(page);
  await expect(page.getByRole("status")).toContainText("Imported 2 donations");
});
