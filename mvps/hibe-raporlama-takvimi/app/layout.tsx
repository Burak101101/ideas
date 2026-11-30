import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Grant Report Calendar — post-award deadlines & budget tracking",
  description:
    "Keep every funder's reporting deadlines in one list, track budget vs. actual per grant and export deadlines to your calendar.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
