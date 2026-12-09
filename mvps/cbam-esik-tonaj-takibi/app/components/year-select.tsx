"use client";

import { usePathname, useRouter } from "next/navigation";

export function YearSelect({ year, years }: { year: number; years: number[] }) {
  const router = useRouter();
  const path = usePathname();
  return (
    <label className="flex items-center gap-2 text-sm text-stone-600">
      Year
      <select
        value={year}
        onChange={(e) => router.push(`${path}?year=${e.target.value}`)}
        className="rounded-md border border-stone-300 bg-white px-2 py-1 text-sm font-medium text-stone-900"
      >
        {years.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </label>
  );
}
