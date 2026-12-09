"use server";

import { revalidatePath } from "next/cache";
import { db } from "@/lib/db";
import { parseCsv, parseDate, parseMassKg } from "@/lib/csv";
import { normalizeCn } from "@/lib/cn";
import { annotate } from "@/lib/calc";
import { isChecklistKey } from "@/lib/checklist";

export type FormState = { ok?: string; error?: string; details?: string[]; values?: Record<string, string>; n?: number };

const yearOf = (fd: FormData) => {
  const y = Number(fd.get("year"));
  return Number.isInteger(y) && y >= 2023 && y <= 2100 ? y : null;
};

function refresh() {
  revalidatePath("/");
  revalidatePath("/declarations");
  revalidatePath("/summary");
}

export async function importCsv(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const year = yearOf(fd);
  const file = fd.get("file");
  if (!year) return { error: "Choose a year.", n };
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV file to upload.", n };
  if (file.size > 5 * 1024 * 1024) return { error: "File is larger than 5 MB.", n };
  const text = await file.text();
  const res = parseCsv(text, year);
  if (res.fatal) return { error: res.fatal, n };
  if (!res.rows.length) return { error: "No valid rows found.", details: res.errors.slice(0, 50), n };

  const fileName = file.name.slice(0, 120) || "upload.csv";
  const before = await db.entry.findMany({ where: { year }, select: { id: true } });
  await db.$transaction(async (tx) => {
    const imp = await tx.import.create({ data: { year, fileName, rowCount: res.rows.length } });
    await tx.entry.createMany({
      data: res.rows.map((r) => ({ year, date: r.date, declarationNo: r.declarationNo, cnCode: r.cnCode, massG: r.massG, broker: r.broker, source: fileName, importId: imp.id })),
    });
  });
  // how many of the new rows are duplicates
  const all = await db.entry.findMany({ where: { year } });
  const oldIds = new Set(before.map((b) => b.id));
  const dups = annotate(all).filter((r) => !oldIds.has(r.id) && r.duplicateOf !== null).length;
  refresh();
  const parts = [`Imported ${res.rows.length} row${res.rows.length === 1 ? "" : "s"} from ${fileName}.`];
  if (dups) parts.push(`${dups} marked as duplicate and not counted.`);
  if (res.errors.length) parts.push(`${res.errors.length} line${res.errors.length === 1 ? "" : "s"} skipped:`);
  return { ok: parts.join(" "), details: res.errors.slice(0, 50), n };
}

export async function addEntry(prev: FormState, fd: FormData): Promise<FormState> {
  const n = (prev.n ?? 0) + 1;
  const values = Object.fromEntries(["date", "declarationNo", "cnCode", "mass", "broker"].map((k) => [k, String(fd.get(k) ?? "")]));
  const fail = (error: string) => ({ error, values, n });
  const year = yearOf(fd);
  if (!year) return fail("Choose a year.");
  const date = parseDate(values.date);
  if (!date) return fail("Enter a valid date.");
  if (!date.startsWith(`${year}-`)) return fail(`Date must be in ${year}. Switch the year to add rows for another year.`);
  const cnCode = normalizeCn(values.cnCode);
  if (!cnCode) return fail("CN code must be 4–10 digits (spaces and dots are fine).");
  const massG = parseMassKg(values.mass);
  if (massG === null) return fail("Net mass must be a positive number of kg.");
  if (massG > 1_000_000_000_000) return fail("Net mass is unrealistically large.");
  await db.entry.create({
    data: { year, date, declarationNo: values.declarationNo.trim().slice(0, 60), cnCode, massG, broker: values.broker.trim().slice(0, 80), source: "manual" },
  });
  refresh();
  return { ok: "Row added.", n };
}

export async function deleteEntry(fd: FormData) {
  const id = Number(fd.get("id"));
  if (Number.isInteger(id)) await db.entry.deleteMany({ where: { id } });
  refresh();
}

export async function deleteImport(fd: FormData) {
  const id = Number(fd.get("id"));
  if (Number.isInteger(id)) await db.import.deleteMany({ where: { id } }); // cascades to its rows
  refresh();
}

export async function setChecklist(year: number, key: string, done: boolean) {
  if (!Number.isInteger(year) || !isChecklistKey(key)) return;
  await db.checklistItem.upsert({
    where: { year_key: { year, key } },
    create: { year, key, done, doneAt: done ? new Date() : null },
    update: { done, doneAt: done ? new Date() : null },
  });
  refresh();
}
