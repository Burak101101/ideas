import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Overdue Ledger — statutory late-payment interest for UK invoices",
  description:
    "Track late B2B invoices, calculate statutory interest and fixed compensation, and draft claim letters.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
