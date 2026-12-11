import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Donor State Register — charity registration by state",
  description:
    "For small US nonprofits: turn your donation export into donations per state, see where registration is likely required, and keep every renewal date, document list and fee on one calendar.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
