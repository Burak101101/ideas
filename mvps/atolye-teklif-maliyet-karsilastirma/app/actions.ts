"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { parseDecimal, parseMoneyCents, parseQuoteInput, type RawQuote } from "@/lib/parse";
import { STATUSES } from "@/lib/report";
import { quoteTotals } from "@/lib/calc";
import { editBlockReason, hasActuals } from "@/lib/rules";

export type FormState = { error?: string; ok?: string; values?: Record<string, string>; n?: number };

function values(fd: FormData): Record<string, string> {
  const v: Record<string, string> = {};
  fd.forEach((val, key) => {
    if (typeof val === "string" && !key.startsWith("$")) v[key] = val;
  });
  return v;
}

function fail(prev: FormState, fd: FormData, error: string): FormState {
  return { error, values: values(fd), n: (prev.n ?? 0) + 1 };
}

function done(prev: FormState, ok?: string): FormState {
  revalidatePath("/", "layout");
  return { ok, n: (prev.n ?? 0) + 1 };
}

function isUnique(e: unknown) {
  return e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";
}

// ---------- settings ----------
export async function saveSettings(prev: FormState, fd: FormData): Promise<FormState> {
  const currencySymbol = String(fd.get("currencySymbol") ?? "").trim() || "$";
  const validity = parseDecimal(String(fd.get("validityDays") ?? "30"));
  if (validity === null || !Number.isInteger(validity) || validity < 1 || validity > 365)
    return fail(prev, fd, "Validity must be a whole number of days (1–365).");
  if (currencySymbol.length > 4) return fail(prev, fd, "Currency symbol can be at most 4 characters.");
  const data = {
    shopName: String(fd.get("shopName") ?? "").trim(),
    shopContact: String(fd.get("shopContact") ?? "").trim(),
    currencySymbol,
    validityDays: validity,
  };
  await db.setting.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  return done(prev, "Settings saved.");
}

// ---------- machines ----------
function machineFields(fd: FormData) {
  const name = String(fd.get("name") ?? "").trim();
  const rate = parseMoneyCents(String(fd.get("rate") ?? ""));
  if (!name) return { error: "Machine name is required." } as const;
  if (name.length > 60) return { error: "Machine name is too long (max 60)." } as const;
  if (rate === null) return { error: "Hourly rate must be a number ≥ 0, e.g. 75 or 82.50." } as const;
  return { name, hourlyRateCents: rate } as const;
}

export async function addMachine(prev: FormState, fd: FormData): Promise<FormState> {
  const f = machineFields(fd);
  if ("error" in f) return fail(prev, fd, f.error!);
  try {
    await db.machine.create({ data: f });
  } catch (e) {
    if (isUnique(e)) return fail(prev, fd, `A machine named “${f.name}” already exists.`);
    throw e;
  }
  return done(prev);
}

export async function updateMachine(prev: FormState, fd: FormData): Promise<FormState> {
  const id = Number(fd.get("id"));
  const f = machineFields(fd);
  if ("error" in f) return fail(prev, fd, f.error!);
  try {
    await db.machine.update({ where: { id }, data: f });
  } catch (e) {
    if (isUnique(e)) return fail(prev, fd, `A machine named “${f.name}” already exists.`);
    throw e;
  }
  return done(prev, "Saved. Existing quotes keep the rate they were priced with.");
}

export async function deleteMachine(prev: FormState, fd: FormData): Promise<FormState> {
  const id = Number(fd.get("id"));
  const used = await db.quoteOperation.count({ where: { machineId: id } });
  if (used > 0) return fail(prev, fd, `Used on ${used} quote line(s); it can’t be deleted. Change its rate instead.`);
  await db.machine.delete({ where: { id } });
  return done(prev);
}

// ---------- materials ----------
function materialFields(fd: FormData) {
  const name = String(fd.get("name") ?? "").trim();
  const unit = String(fd.get("unit") ?? "").trim() || "kg";
  const price = parseMoneyCents(String(fd.get("price") ?? ""));
  if (!name) return { error: "Material name is required." } as const;
  if (name.length > 60) return { error: "Material name is too long (max 60)." } as const;
  if (unit.length > 12) return { error: "Unit is too long (max 12), e.g. kg, m, sheet, pc." } as const;
  if (price === null) return { error: "Price per unit must be a number ≥ 0, e.g. 4 or 4.25." } as const;
  return { name, unit, unitPriceCents: price } as const;
}

export async function addMaterial(prev: FormState, fd: FormData): Promise<FormState> {
  const f = materialFields(fd);
  if ("error" in f) return fail(prev, fd, f.error!);
  try {
    await db.material.create({ data: f });
  } catch (e) {
    if (isUnique(e)) return fail(prev, fd, `A material named “${f.name}” already exists.`);
    throw e;
  }
  return done(prev);
}

export async function updateMaterial(prev: FormState, fd: FormData): Promise<FormState> {
  const id = Number(fd.get("id"));
  const f = materialFields(fd);
  if ("error" in f) return fail(prev, fd, f.error!);
  try {
    await db.material.update({ where: { id }, data: f });
  } catch (e) {
    if (isUnique(e)) return fail(prev, fd, `A material named “${f.name}” already exists.`);
    throw e;
  }
  return done(prev, "Saved. Existing quotes keep the price they were priced with.");
}

export async function deleteMaterial(prev: FormState, fd: FormData): Promise<FormState> {
  const id = Number(fd.get("id"));
  const used = await db.quoteMaterial.count({ where: { materialId: id } });
  if (used > 0) return fail(prev, fd, `Used on ${used} quote line(s); it can’t be deleted. Change its price instead.`);
  await db.material.delete({ where: { id } });
  return done(prev);
}

// ---------- quotes ----------
export async function saveQuote(id: number | null, raw: RawQuote): Promise<{ errors: string[] }> {
  const parsed = parseQuoteInput(raw);
  if (!parsed.ok) return { errors: parsed.errors };
  const q = parsed.value;
  if (id !== null) {
    const existing = await db.quote.findUnique({ where: { id }, include: { operations: true, materials: true } });
    if (!existing) return { errors: ["Quote not found."] };
    const blocked = editBlockReason(existing);
    if (blocked) return { errors: [blocked] };
  }
  const machines = await db.machine.findMany({ where: { id: { in: q.operations.map((o) => o.machineId) } } });
  const materials = await db.material.findMany({ where: { id: { in: q.materials.map((m) => m.materialId) } } });
  const errors: string[] = [];
  const ops = q.operations.map((o, i) => {
    const m = machines.find((x) => x.id === o.machineId);
    if (!m) errors.push(`Operation ${i + 1}: machine no longer exists.`);
    return { machineId: o.machineId, machineName: m?.name ?? "", description: o.description, setupHours: o.setupHours, cycleHours: o.cycleHours, rateCents: m?.hourlyRateCents ?? 0, position: i };
  });
  const mats = q.materials.map((l, i) => {
    const m = materials.find((x) => x.id === l.materialId);
    if (!m) errors.push(`Material ${i + 1}: material no longer exists.`);
    return { materialId: l.materialId, materialName: m?.name ?? "", unit: m?.unit ?? "", qtyPerPart: l.qtyPerPart, unitPriceCents: m?.unitPriceCents ?? 0, position: i };
  });
  if (errors.length) return { errors };
  if (quoteTotals({ quantity: q.quantity, marginPct: q.marginPct, operations: ops, materials: mats }).priceCents <= 0)
    return { errors: ["The quoted price is 0. Check the hours, amounts and the rates on the Rates page."] };
  const head = { customer: q.customer, customerContact: q.customerContact, partName: q.partName, quantity: q.quantity, marginPct: q.marginPct, notes: q.notes, quotedAt: new Date() };
  let quoteId: number;
  if (id === null) {
    const created = await db.quote.create({ data: { ...head, operations: { create: ops }, materials: { create: mats } } });
    quoteId = created.id;
  } else {
    await db.$transaction([
      db.quoteOperation.deleteMany({ where: { quoteId: id } }),
      db.quoteMaterial.deleteMany({ where: { quoteId: id } }),
      db.quote.update({ where: { id }, data: { ...head, operations: { create: ops }, materials: { create: mats } } }),
    ]);
    quoteId = id;
  }
  revalidatePath("/", "layout");
  redirect(`/quotes/${quoteId}`);
}

export async function setStatus(fd: FormData) {
  const id = Number(fd.get("id"));
  const status = String(fd.get("status"));
  if (!STATUSES.includes(status as never)) return;
  const q = await db.quote.findUnique({ where: { id }, include: { operations: true, materials: true } });
  if (!q || q.status === status) return;
  // Leaving "won" with real hours recorded would let the quote be edited and the actuals lost (review K1).
  if (q.status === "won" && hasActuals(q)) return;
  await db.quote.update({ where: { id }, data: { status, ...(status === "won" ? {} : { completedAt: null }) } });
  revalidatePath("/", "layout");
}

export async function clearActuals(fd: FormData) {
  const id = Number(fd.get("id"));
  await db.$transaction([
    db.quoteOperation.updateMany({ where: { quoteId: id }, data: { actualHours: null } }),
    db.quoteMaterial.updateMany({ where: { quoteId: id }, data: { actualCostCents: null } }),
    db.quote.update({ where: { id }, data: { completedAt: null } }),
  ]);
  revalidatePath("/", "layout");
}

export async function deleteQuote(fd: FormData) {
  const id = Number(fd.get("id"));
  await db.quote.delete({ where: { id } });
  revalidatePath("/", "layout");
  redirect("/");
}

export async function saveActuals(prev: FormState, fd: FormData): Promise<FormState> {
  const id = Number(fd.get("id"));
  const quote = await db.quote.findUnique({ where: { id }, include: { operations: true, materials: true } });
  if (!quote) return fail(prev, fd, "Quote not found.");
  if (quote.status !== "won") return fail(prev, fd, "Actuals can only be recorded on won jobs.");
  const opUpdates: { id: number; actualHours: number | null }[] = [];
  const matUpdates: { id: number; actualCostCents: number | null }[] = [];
  const errors: string[] = [];
  quote.operations.forEach((o, i) => {
    const raw = String(fd.get(`op_${o.id}`) ?? "").trim();
    const v = raw === "" ? null : parseDecimal(raw);
    if (raw !== "" && v === null) errors.push(`Operation ${i + 1}: actual hours must be a number ≥ 0.`);
    opUpdates.push({ id: o.id, actualHours: v });
  });
  quote.materials.forEach((m, i) => {
    const raw = String(fd.get(`mat_${m.id}`) ?? "").trim();
    const v = raw === "" ? null : parseMoneyCents(raw);
    if (raw !== "" && v === null) errors.push(`Material ${i + 1}: actual cost must be an amount ≥ 0.`);
    matUpdates.push({ id: m.id, actualCostCents: v });
  });
  if (errors.length) return fail(prev, fd, errors.join(" "));
  const complete = opUpdates.every((o) => o.actualHours !== null) && matUpdates.every((m) => m.actualCostCents !== null);
  await db.$transaction([
    ...opUpdates.map((o) => db.quoteOperation.update({ where: { id: o.id }, data: { actualHours: o.actualHours } })),
    ...matUpdates.map((m) => db.quoteMaterial.update({ where: { id: m.id }, data: { actualCostCents: m.actualCostCents } })),
    db.quote.update({ where: { id }, data: { completedAt: complete ? quote.completedAt ?? new Date() : null } }),
  ]);
  return done(prev, complete ? "Actuals saved — job is complete and counts in the report." : "Saved. Fill in every line to complete the job.");
}
