export const inputBase =
  "mt-1 min-w-0 rounded-md border border-ink/20 bg-white px-3 py-2 text-sm focus:border-teal focus:outline-none focus:ring-2 focus:ring-teal/30";
export const input = `${inputBase} w-full`;
const btn = "rounded-md px-3 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-50";
export const btnPrimary = `${btn} bg-teal text-white hover:bg-teal/90`;
export const btnGhost = `${btn} border border-ink/20 bg-white hover:bg-ink/5`;
export const btnDanger = `${btn} border border-brick/40 bg-white text-brick hover:bg-brick/5`;
export const card = "rounded-xl border border-ink/10 bg-white p-4 shadow-sm sm:p-5";
export const label = "block text-sm font-medium";

export function plural(n: number, one: string, many = `${one}s`) {
  return `${n} ${n === 1 ? one : many}`;
}

export function download(filename: string, text: string, type: string) {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
