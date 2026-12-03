import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Packaging Register Tracker — EU packaging EPR, country by country",
  description:
    "For small cross-border shops in the EU: see each country's packaging registration and reporting rules, turn your order export into packaging weight per country and material, and keep registration numbers and deadlines in one place.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
