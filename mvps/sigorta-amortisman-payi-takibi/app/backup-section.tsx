"use client";
import { useEffect, useState } from "react";
import { backupFileName, backupJson, backupStale, LAST_BACKUP_KEY, mergeBackup, readBackup } from "@/lib/backup";
import type { Claim } from "@/lib/claim";
import { fmtDate } from "@/lib/dates";

const getLast = () => { try { return localStorage.getItem(LAST_BACKUP_KEY); } catch { return null; } };
const setLast = (d: string) => { try { localStorage.setItem(LAST_BACKUP_KEY, d); } catch { /* reminder only */ } };

export function BackupSection({ claims, today, update }: {
  claims: Claim[]; today: string; update: (fn: (prev: Claim[]) => Claim[]) => boolean;
}) {
  const [last, setLastState] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [fileKey, setFileKey] = useState(0);
  useEffect(() => setLastState(getLast()), []);

  function download() {
    const url = URL.createObjectURL(new Blob([backupJson(claims, today)], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = backupFileName(today);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setLast(today);
    setLastState(today);
    setMsg({ ok: true, text: "Backup downloaded. Keep it somewhere safe (cloud drive, e-mail to yourself)." });
  }

  async function restore(f: File | undefined) {
    if (!f) return;
    setFileKey((k) => k + 1);
    const r = readBackup(await f.text());
    if (!r.ok) return setMsg({ ok: false, text: r.error });
    let stats = { added: 0, replaced: 0 };
    const ok = update((prev) => { const m = mergeBackup(prev, r.value); stats = m; return m.claims; });
    if (!ok) return setMsg({ ok: false, text: "Could not restore — browser storage is full or blocked." });
    setMsg({ ok: true, text: `Restored ${r.value.length} claim${r.value.length === 1 ? "" : "s"} (${stats.added} added, ${stats.replaced} replaced).` });
  }

  const stale = backupStale(last, claims.length, today);
  return (
    <section className="card" aria-labelledby="backup-h">
      <h2 id="backup-h" className="mb-1 text-lg font-semibold">Back up &amp; restore</h2>
      <p className="text-sm text-ink/70">
        Your claims and receipt files are stored only in this browser. Clearing site data, switching devices or a browser
        cleaning up unused sites can erase them. Download a backup after each change and keep it safe.
      </p>
      {stale && (
        <p role="status" data-testid="backup-reminder" className="mt-2 rounded border-l-4 border-amber bg-amber/10 p-2 text-sm">
          {last ? `Your last backup is from ${fmtDate(last)}.` : "You have not downloaded a backup yet."} Download one now.
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button className="btn" onClick={download} disabled={claims.length === 0}>Download backup (JSON)</button>
        <label className="btn-ghost cursor-pointer">
          Restore from backup…
          <input key={fileKey} type="file" accept="application/json,.json" className="sr-only" aria-label="Restore from backup"
            onChange={(e) => restore(e.target.files?.[0])} />
        </label>
        {last && !stale && <span className="text-xs text-ink/60" data-testid="last-backup">Last backup {fmtDate(last)}</span>}
      </div>
      {msg && <p role={msg.ok ? "status" : "alert"} data-testid="backup-msg" className={`mt-2 text-sm ${msg.ok ? "text-leaf" : "text-brick"}`}>{msg.text}</p>}
    </section>
  );
}
