"use client";
export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-md border border-stone-300 px-3 py-1.5 text-sm font-medium hover:bg-stone-100 print:hidden">
      Print / save PDF
    </button>
  );
}
