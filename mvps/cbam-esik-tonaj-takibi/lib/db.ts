import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;

export async function entriesFor(year: number) {
  return db.entry.findMany({ where: { year }, orderBy: [{ date: "asc" }, { id: "asc" }] });
}

/** Years that have data, plus the current year and the one before. */
export async function yearOptions(current: number) {
  const rows = await db.entry.findMany({ distinct: ["year"], select: { year: true } });
  return [...new Set([current, current - 1, ...rows.map((r) => r.year)])].sort((a, b) => b - a);
}
