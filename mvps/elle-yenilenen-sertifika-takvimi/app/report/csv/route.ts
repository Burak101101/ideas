import { today as todayFn } from "@/lib/dates";
import { reportCsv } from "@/lib/report";
import { readFilter, reportRows } from "@/lib/report-query";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const sp = Object.fromEntries(new URL(req.url).searchParams);
  const f = readFilter(sp, todayFn());
  const rows = f.from > f.to ? [] : await reportRows(f);
  const slug = (f.client || "all-clients").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "client";
  return new Response("﻿" + reportCsv(rows), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="replacements-${slug}-${f.from}-to-${f.to}.csv"`,
    },
  });
}
