import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Signing Fee Matcher — match bank deposits to notary signing jobs",
  description:
    "Import your bank CSV, match each deposit to the loan signings it pays for, split batch payouts, and see which signing companies still owe you.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
