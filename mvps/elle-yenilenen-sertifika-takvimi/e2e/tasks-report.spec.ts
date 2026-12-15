import { expect, test } from "@playwright/test";
import { addCert, addDays, addDevice, TODAY, uniq } from "./helpers";

test("cert expiring in 20 days shows device tasks; marking one installed lowers remaining; report CSV matches", async ({ page }) => {
  const cn = uniq("mail") + ".gamma.test";
  const client = uniq("Gamma");
  await addCert(page, { cn, expires: addDays(TODAY, 20) });
  await addDevice(page, { client, name: "Mail gateway", owner: "Deniz" });
  await addDevice(page, { client, name: "Door controller" });

  await page.goto("/");
  const sec = page.getByRole("region", { name: `Tasks for ${cn}` });
  await expect(sec.getByText("Mail gateway")).toBeVisible();
  await expect(sec.getByText("Door controller")).toBeVisible();
  await expect(sec.getByTestId("remaining")).toHaveText("2 of 2 devices remaining");

  const install = sec.getByRole("form", { name: "Install Mail gateway" });
  await install.getByLabel("Installed on").fill(addDays(TODAY, -1));
  await install.getByRole("button", { name: "Mark installed" }).click();
  await expect(sec.getByTestId("remaining")).toHaveText("1 of 2 devices remaining");
  await expect(sec.getByText(`Installed ${addDays(TODAY, -1)}`)).toBeVisible();
  await page.reload();
  await expect(sec.getByTestId("remaining")).toHaveText("1 of 2 devices remaining");

  // report for this client
  await page.goto("/report");
  const f = page.getByRole("form", { name: "Report filter" });
  await f.getByLabel("Client").selectOption(client);
  await f.getByLabel("From").fill(addDays(TODAY, -30));
  await f.getByLabel("To").fill(TODAY);
  await f.getByRole("button", { name: "Show report" }).click();
  await expect(page.getByTestId("report-count")).toContainText("1 replacement ·");
  const shown = await page.getByRole("region", { name: "Report" }).locator("tbody tr").count();
  expect(shown).toBe(1);

  const [dl] = await Promise.all([page.waitForEvent("download"), page.getByRole("link", { name: "Download CSV" }).click()]);
  const text = (await (await import("node:fs/promises")).readFile((await dl.path())!, "utf8")).replace(/^﻿/, "");
  const lines = text.trim().split(/\r\n/);
  expect(lines[0]).toBe("installed_on,client,device,endpoint,certificate,owner,certificate_expiry_replaced");
  expect(lines.length - 1).toBe(shown);
  expect(lines[1]).toContain("Mail gateway");
  expect(lines[1]).toContain("Deniz");

  // undo removes it from the task list again
  await page.goto("/");
  page.once("dialog", (d) => d.accept());
  await sec.getByRole("button", { name: "Undo" }).click();
  await expect(sec.getByTestId("remaining")).toHaveText("2 of 2 devices remaining");
});

test("completing a renewal closes the window but keeps installations in the report", async ({ page }) => {
  const cn = uniq("done") + ".delta.test";
  const client = uniq("Delta");
  await addCert(page, { cn, expires: addDays(TODAY, 10) });
  await addDevice(page, { client, name: "Camera NVR" });
  await page.goto("/");
  const sec = page.getByRole("region", { name: `Tasks for ${cn}` });
  await sec.getByRole("form", { name: "Install Camera NVR" }).getByRole("button", { name: "Mark installed" }).click();
  await expect(sec.getByTestId("remaining")).toHaveText("0 of 1 device remaining");
  const cf = sec.getByRole("form", { name: `Complete renewal of ${cn}` });
  await cf.getByLabel("New certificate expires on").fill(addDays(TODAY, 200));
  await cf.getByRole("button", { name: "Complete renewal" }).click();
  await expect(page.getByRole("region", { name: `Tasks for ${cn}` })).toHaveCount(0);
  await page.goto(`/report?client=${encodeURIComponent(client)}&from=${addDays(TODAY, -5)}&to=${TODAY}`);
  await expect(page.getByTestId("report-count")).toContainText("1 replacement ·");
});

test("invalid report dates are reported, not silently replaced (review Y3)", async ({ page }) => {
  await page.goto("/report?from=garbage&to=x");
  await expect(page.getByRole("alert").filter({ hasText: "Ignored" })).toContainText("Ignored an invalid “From” and “To” date");
  await expect(page.getByTestId("report-count")).toContainText(`${TODAY.slice(0, 8)}01 to ${TODAY}`);
  await page.goto(`/report?from=${TODAY.slice(0, 8)}01&to=${TODAY}`);
  await expect(page.getByRole("alert").filter({ hasText: "Ignored" })).toHaveCount(0);
});

test("tasks can be filtered by client", async ({ page }) => {
  const cn = uniq("filter") + ".multi.test";
  const a = uniq("Alpha");
  const b = uniq("Beta");
  await addCert(page, { cn, expires: addDays(TODAY, 15) });
  await addDevice(page, { client: a, name: "Alpha firewall" });
  await addDevice(page, { client: b, name: "Beta printer" });
  await page.goto("/");
  const filter = page.getByRole("form", { name: "Task filter" });
  await filter.getByLabel("Client").selectOption(a);
  await filter.getByRole("button", { name: "Filter" }).click();
  await expect(page).toHaveURL(/client=/);
  const sec = page.getByRole("region", { name: `Tasks for ${cn}` });
  await expect(sec.getByText("Alpha firewall")).toBeVisible();
  await expect(sec.getByText("Beta printer")).toHaveCount(0);
  await expect(sec.getByTestId("remaining")).toHaveText("1 of 1 device remaining");
  await expect(sec.getByText("Show all clients")).toBeVisible();
  await expect(sec.getByRole("form", { name: `Complete renewal of ${cn}` })).toHaveCount(0);
});
