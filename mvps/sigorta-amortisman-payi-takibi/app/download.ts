import { claimCsv, csvFileName } from "@/lib/csv";
import type { Claim } from "@/lib/claim";

export function downloadCsv(c: Claim) {
  const url = URL.createObjectURL(new Blob([claimCsv(c)], { type: "text/csv;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = csvFileName(c);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
