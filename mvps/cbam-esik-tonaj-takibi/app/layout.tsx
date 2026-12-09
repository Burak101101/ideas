import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { YearNav } from "./components/year-nav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Tonnage Ledger — CBAM 50 t threshold",
  description: "Track cumulative CBAM-goods imports against the 50 tonne annual threshold across all your customs brokers.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <header className="border-b border-stone-200 bg-white print:hidden">
          <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-6 gap-y-2 px-4 py-3">
            <Link href="/" className="font-semibold tracking-tight">
              Tonnage <span className="text-teal-800">Ledger</span>
            </Link>
            <Suspense>
              <YearNav />
            </Suspense>
          </div>
        </header>
        <main className="mx-auto max-w-5xl px-4 py-6 print:max-w-none print:p-0">{children}</main>
      </body>
    </html>
  );
}
