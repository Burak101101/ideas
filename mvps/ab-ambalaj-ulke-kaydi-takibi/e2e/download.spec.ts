import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import { open, rowValues, setupAcceptance } from "./helpers";

test("CSV download contains the same values as the on-screen table", async ({ page }) => {
  await open(page);
  await setupAcceptance(page);
  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Download CSV" }).click()]);
  expect(dl.suggestedFilename()).toBe("packaging-by-country-2026-12-03.csv");
  const text = await readFile((await dl.path())!, "utf8");
  const lines = text.trim().split("\n").map((l) => l.split(","));
  expect(lines[0].slice(0, 7)).toEqual(["country", "country_name", "paper_g", "plastic_g", "glass_g", "metal_g", "total_g"]);
  const de = lines.find((l) => l[0] === "DE")!;
  const fr = lines.find((l) => l[0] === "FR")!;
  expect(lines[0].slice(7)).toEqual(["paper_kg", "plastic_kg", "glass_kg", "metal_kg", "total_kg"]);
  expect(de.slice(7)).toEqual(["0.24", "0.02", "0.3", "0", "0.56"]);
  expect(de.slice(2, 7)).toEqual((await rowValues(page, "Germany")).map((v) => v.replace(/,/g, "")));
  expect(fr.slice(2, 7)).toEqual((await rowValues(page, "France")).map((v) => v.replace(/,/g, "")));
});
