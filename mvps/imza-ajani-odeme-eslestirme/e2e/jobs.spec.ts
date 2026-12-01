import { expect, test } from "@playwright/test";
import { addJob, jobRow, jobs, open } from "./helpers";

test("add → shows Unpaid; edit and delete update the list", async ({ page }) => {
  await open(page);
  await addJob(page, { date: "2026-11-20", company: "Harbor Closings", order: "HC-1001", fee: "150" });
  await expect(jobs(page)).toHaveCount(1);
  const row = jobRow(page, "HC-1001");
  await expect(row).toContainText("Harbor Closings");
  await expect(row).toContainText("$150.00");
  await expect(row).toContainText("Unpaid");

  await row.getByRole("button", { name: "Edit" }).click();
  const form = page.getByRole("form", { name: "Job details" });
  await expect(form.getByLabel("Fee ($)")).toHaveValue("150.00");
  await form.getByLabel("Fee ($)").fill("175");
  await form.getByLabel("Company").fill("Harbor Closings LLC");
  await form.getByRole("button", { name: "Save changes" }).click();
  await expect(jobRow(page, "HC-1001")).toContainText("$175.00");
  await expect(jobRow(page, "HC-1001")).toContainText("Harbor Closings LLC");
  await expect(jobs(page)).toHaveCount(1);

  await jobRow(page, "HC-1001").getByRole("button", { name: "Delete" }).click();
  await jobRow(page, "HC-1001").getByRole("button", { name: "Confirm delete" }).click();
  await expect(jobs(page)).toHaveCount(0);
  await expect(page.getByText("No jobs yet")).toBeVisible();
});

test("form validates fee and company", async ({ page }) => {
  await open(page);
  const form = page.getByRole("form", { name: "Job details" });
  await expect(form.getByLabel("Signing date")).toHaveValue("2026-11-30");
  await form.getByLabel("Fee ($)").fill("12.345");
  await form.getByRole("button", { name: "Add job" }).click();
  await expect(form.getByText("Enter the company that hired you.")).toBeVisible();
  await expect(form.getByText("Use at most 2 decimal places.")).toBeVisible();
  await expect(jobs(page)).toHaveCount(0);
});
