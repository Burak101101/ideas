"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/declarations", label: "Declarations" },
  { href: "/summary", label: "Annual summary" },
];

export function YearNav() {
  const year = useSearchParams().get("year");
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
      {links.map((l) => (
        <Link
          key={l.href}
          href={year ? `${l.href}?year=${encodeURIComponent(year)}` : l.href}
          aria-current={path === l.href ? "page" : undefined}
          className={path === l.href ? "font-medium text-teal-800 underline underline-offset-4" : "text-stone-600 hover:text-stone-900"}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
