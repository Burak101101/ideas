"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", label: "Tasks" },
  { href: "/certificates", label: "Certificates" },
  { href: "/calendar", label: "Calendar" },
  { href: "/report", label: "Report" },
];

export function Nav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="flex flex-wrap gap-1 text-sm">
      {LINKS.map((l) => {
        const active = l.href === "/" ? path === "/" : path.startsWith(l.href);
        return (
          <Link key={l.href} href={l.href} aria-current={active ? "page" : undefined} className={`rounded-md px-2.5 py-1 ${active ? "bg-emerald-50 font-medium text-emerald-900" : "text-stone-600 hover:bg-stone-100"}`}>
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
