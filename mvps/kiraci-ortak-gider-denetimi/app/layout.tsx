import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SaveWarning } from "./ui";

export const metadata: Metadata = {
  title: "Commons Check: check your yearly CAM statement",
  description: "Compare a landlord's yearly common area maintenance statement with your lease: share, cap, excluded costs and dispute deadline.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="border-b border-line bg-white print:hidden">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
            <Link href="/" className="text-lg font-bold text-plum">Commons Check</Link>
            <span className="text-right text-xs text-soft">Saved only in this browser</span>
          </div>
        </header>
        <SaveWarning />
        <main className="mx-auto max-w-5xl px-4 py-6 print:max-w-none print:p-0">{children}</main>
        <footer className="mx-auto max-w-5xl px-4 pb-8 text-xs text-soft print:hidden">
          This tool does arithmetic from what you enter. It is not legal advice; your lease decides what applies.
        </footer>
      </body>
    </html>
  );
}
