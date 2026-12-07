import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quote vs Actual",
  description: "Job-shop quoting with machine rates, win rate and quote-vs-actual cost tracking.",
};

const nav = [
  { href: "/", label: "Quotes" },
  { href: "/rates", label: "Rates" },
  { href: "/report", label: "Report" },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-stone-200 bg-white print:hidden">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="font-semibold tracking-tight">
              Quote <span className="text-amber-700">vs</span> Actual
            </Link>
            <nav aria-label="Main" className="flex gap-4 text-sm">
              {nav.map((n) => (
                <Link key={n.href} href={n.href} className="text-stone-600 hover:text-stone-900">
                  {n.label}
                </Link>
              ))}
            </nav>
            <Link href="/quotes/new" className="ml-auto rounded-md bg-amber-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-amber-700">
              New quote
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 print:max-w-none print:p-0">{children}</main>
      </body>
    </html>
  );
}
