import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Commission Check — find wrong OTA commission lines",
  description:
    "Compare an online travel agency commission invoice with your PMS reservation export and list cancelled, no-show, shortened or over-rated bookings to dispute.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen font-sans antialiased">
        <header className="border-b border-line bg-white">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
            <span className="text-lg font-bold text-teal">Commission Check</span>
            <span className="hidden text-xs text-ink/60 sm:block">Files are read in your browser and never uploaded.</span>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
