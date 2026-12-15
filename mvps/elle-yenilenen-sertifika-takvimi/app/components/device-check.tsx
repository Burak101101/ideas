"use client";

import { ActionForm } from "./action-form";
import { verifyDevice } from "@/app/actions";
import { badge, btnGhost } from "@/app/ui";

export type CheckInfo = {
  id: number;
  name: string;
  host: string;
  checkedAt: string | null;
  checkStatus: string | null;
  checkNotAfter: string | null;
  checkFingerprint: string | null;
  checkSubject: string | null;
  checkError: string | null;
  reason: string | null;
  expected: string;
};

const fmt = (hex: string) => hex.match(/.{2}/g)?.join(":") ?? hex;

export function DeviceCheck({ d }: { d: CheckInfo }) {
  return (
    <div className="flex flex-col gap-1.5" data-testid={`check-${d.id}`}>
      {d.host ? (
        <ActionForm action={verifyDevice} label={`Verify ${d.name}`} className="flex flex-wrap items-center gap-2">
          {(_, pending) => (
            <>
              <input type="hidden" name="id" value={d.id} />
              <button type="submit" disabled={pending} className={btnGhost}>
                {pending ? "Checking…" : "Verify"}
              </button>
            </>
          )}
        </ActionForm>
      ) : (
        <p className="text-xs text-stone-500">Add a host to verify.</p>
      )}
      {d.checkStatus && d.checkStatus !== "error" && (
        <div className="text-xs">
          {d.checkStatus === "stale" && <span className={`${badge} bg-red-100 text-red-800`}>Serving old certificate</span>}
          {d.checkStatus === "match" && <span className={`${badge} bg-emerald-100 text-emerald-900`}>Serving expected certificate</span>}
          {d.checkStatus === "read" && <span className={`${badge} bg-stone-100 text-stone-700`}>Not confirmed</span>}
          {d.reason && (
            <p className="mt-1 text-stone-700" data-testid="check-reason">
              {d.reason}
            </p>
          )}
          <dl className="mt-1 grid grid-cols-[auto_1fr] gap-x-2 text-stone-600">
            <dt>Served expiry</dt>
            <dd data-testid="served-expiry">{d.checkNotAfter}</dd>
            {d.checkSubject && (
              <>
                <dt>Subject</dt>
                <dd className="break-all">{d.checkSubject}</dd>
              </>
            )}
            <dt>Fingerprint</dt>
            <dd className="break-all font-mono" data-testid="served-fingerprint">
              {fmt(d.checkFingerprint ?? "")}
            </dd>
            {d.checkStatus === "stale" && d.expected && (
              <>
                <dt>Expected</dt>
                <dd className="break-all font-mono">{fmt(d.expected)}</dd>
              </>
            )}
            <dt>Checked</dt>
            <dd>{d.checkedAt}</dd>
          </dl>
        </div>
      )}
      {d.checkStatus === "error" && (
        <p className="text-xs text-red-700">
          Last check failed ({d.checkedAt}): {d.checkError}
        </p>
      )}
    </div>
  );
}
