import { PrismaClient } from "@prisma/client";

const g = globalThis as unknown as { prisma?: PrismaClient };
export const db = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = db;

export async function getSettings() {
  return (await db.setting.findUnique({ where: { id: 1 } })) ?? { id: 1, shopName: "", shopContact: "", currencySymbol: "$", validityDays: 30 };
}

export function quoteNumber(id: number) {
  return `Q-${String(id).padStart(4, "0")}`;
}
