import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Holdback Ledger — recover withheld depreciation before the deadline",
  description:
    "Track insurance payments, withheld depreciation, repair receipts and the deadline to claim recoverable depreciation after a home insurance loss.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-US">
      <body className="min-h-screen font-sans antialiased">
        <header className="no-print border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <Link href="/" className="text-lg font-bold text-teal">Holdback Ledger</Link>
            <span className="hidden text-xs text-ink/60 sm:block">Your data stays in this browser.</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
