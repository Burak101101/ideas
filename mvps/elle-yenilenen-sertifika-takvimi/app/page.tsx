import Link from "next/link";
import { certsWithDevices, checkInfo } from "@/lib/queries";
import { addDays, today as todayFn } from "@/lib/dates";
import { dcvStatus, maxLifetime, windowOpen } from "@/lib/rules";
import { relDays, plural } from "@/lib/view";
import { showEndpoint } from "@/lib/endpoint";
import { DeviceCheck } from "./components/device-check";
import { InstallForm } from "./components/install-form";
import { CompleteRenewalForm } from "./components/complete-form";
import { ConfirmButton } from "./components/confirm-button";
import { undoInstalled } from "./actions";
import { badge, btnDanger, card } from "./ui";

export const dynamic = "force-dynamic";

export default async function TasksPage() {
  const today = todayFn();
  const certs = await certsWithDevices();
  const open = certs.filter((c) => windowOpen(c, today));
  const soon = certs.filter((c) => !windowOpen(c, today) && addDays(c.expiresOn, -c.windowDays) <= addDays(today, 60));

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Renewal tasks</h1>
        <p className="text-sm text-stone-600">Certificates whose renewal window is open, with one task per device where the certificate is installed by hand. Today: {today}.</p>
      </div>

      {certs.length === 0 && (
        <div className={card}>
          <p className="text-sm">
            No certificates yet. <Link href="/certificates" className="font-medium text-emerald-800 underline">Add your first certificate</Link> and the devices it is installed on.
          </p>
        </div>
      )}
      {certs.length > 0 && open.length === 0 && <p className={`${card} text-sm`}>No renewal window is open right now.</p>}

      {open.map((c) => {
        const done = new Map(c.installations.filter((i) => i.cycle === c.expiresOn && i.deviceId !== null).map((i) => [i.deviceId!, i]));
        const remaining = c.devices.filter((d) => !done.has(d.id)).length;
        const dcv = dcvStatus(c, today);
        const expired = c.expiresOn < today;
        return (
          <section key={c.id} className={card} aria-label={`Tasks for ${c.commonName}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold break-all">
                  <Link href={`/certificates/${c.id}`} className="hover:underline">
                    {c.commonName}
                  </Link>
                </h2>
                <p className="text-sm text-stone-600">
                  Expires {c.expiresOn} ({relDays(c.expiresOn, today)}) {expired && <span className={`${badge} bg-red-100 text-red-800`}>Expired</span>}{" "}
                  {dcv.needed && <span className={`${badge} bg-amber-100 text-amber-900`}>Re-validation needed</span>}
                </p>
              </div>
              <p className="text-sm font-medium" data-testid="remaining">
                {remaining} of {plural(c.devices.length, "device")} remaining
              </p>
            </div>
            {!c.expectedFingerprint && c.devices.length > 0 && (
              <p className="mt-2 text-xs text-stone-600">
                Tip: add the new certificate&apos;s SHA-256 fingerprint on the <Link className="underline" href={`/certificates/${c.id}`}>certificate page</Link> so “Verify” can spot devices still serving the old one.
              </p>
            )}
            {c.devices.length === 0 && <p className="mt-3 text-sm text-stone-600">No devices recorded for this certificate.</p>}
            <ul className="mt-3 divide-y divide-stone-100">
              {c.devices.map((d) => {
                const inst = done.get(d.id);
                return (
                  <li key={d.id} className="grid gap-3 py-3 md:grid-cols-[1.2fr_1fr_1fr]" data-testid={`task-${d.id}`}>
                    <div className="min-w-0">
                      <p className="font-medium">
                        {d.name} <span className="text-sm font-normal text-stone-500">· {d.client}</span>
                      </p>
                      <p className="text-xs text-stone-600 break-all">
                        {showEndpoint(d.host, d.port) || "no host"} {d.owner && <>· owner {d.owner}</>}
                      </p>
                      {d.steps && (
                        <details className="mt-1 text-xs">
                          <summary className="cursor-pointer text-emerald-800">Installation steps</summary>
                          <pre className="mt-1 whitespace-pre-wrap font-sans text-stone-700">{d.steps}</pre>
                        </details>
                      )}
                    </div>
                    <div>
                      {inst ? (
                        <div className="flex flex-wrap items-center gap-2 text-sm">
                          <span className={`${badge} bg-emerald-100 text-emerald-900`}>Installed {inst.installedOn}</span>
                          <form action={undoInstalled}>
                            <input type="hidden" name="id" value={inst.id} />
                            <ConfirmButton message="Undo this installation record?" className={btnDanger}>
                              Undo
                            </ConfirmButton>
                          </form>
                        </div>
                      ) : (
                        <InstallForm deviceId={d.id} name={d.name} today={today} />
                      )}
                    </div>
                    <DeviceCheck d={checkInfo(d, c.expectedFingerprint)} />
                  </li>
                );
              })}
            </ul>
            <details className="mt-3 rounded-md bg-stone-50 p-3" open={remaining === 0 && c.devices.length > 0}>
              <summary className="cursor-pointer text-sm font-medium">Complete renewal (enter the new certificate&apos;s expiry)</summary>
              <div className="mt-3">
                <CompleteRenewalForm certId={c.id} name={c.commonName} suggested={addDays(today, maxLifetime(today, c.lifetimeRule))} />
              </div>
            </details>
          </section>
        );
      })}

      {soon.length > 0 && (
        <section className={card} aria-label="Coming up">
          <h2 className="font-semibold">Windows opening in the next 60 days</h2>
          <ul className="mt-2 text-sm">
            {soon.map((c) => (
              <li key={c.id} className="py-1">
                <Link href={`/certificates/${c.id}`} className="font-medium hover:underline">
                  {c.commonName}
                </Link>{" "}
                — window opens {addDays(c.expiresOn, -c.windowDays)} ({relDays(addDays(c.expiresOn, -c.windowDays), today)}), {plural(c.devices.length, "device")}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
