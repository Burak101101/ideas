import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { clientNames, checkInfo } from "@/lib/queries";
import { today as todayFn } from "@/lib/dates";
import { dcvStatus, projectRenewals } from "@/lib/rules";
import { relDays } from "@/lib/view";
import { showEndpoint } from "@/lib/endpoint";
import { formatFingerprint } from "@/lib/fingerprint";
import { CertForm } from "../../components/cert-form";
import { DeviceForm, EMPTY_DEVICE } from "../../components/device-form";
import { DeviceCheck } from "../../components/device-check";
import { ConfirmButton } from "../../components/confirm-button";
import { addDevice, deleteCert, deleteDevice, updateCert, updateDevice } from "../../actions";
import { badge, btnDanger, card, td, th } from "../../ui";

export const dynamic = "force-dynamic";

export default async function CertificatePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ added?: string }> }) {
  const { id } = await params;
  const { added } = await searchParams;
  const n = Number(id);
  const c = Number.isInteger(n) ? await db.certificate.findUnique({ where: { id: n }, include: { devices: { orderBy: [{ client: "asc" }, { name: "asc" }] } } }) : null;
  if (!c) notFound();
  const today = todayFn();
  const plan = projectRenewals(c, today);
  const dcv = dcvStatus(c, today);
  const clients = await clientNames();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link href="/certificates" className="text-sm text-emerald-800 hover:underline">
          ← Certificates
        </Link>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight break-all">{c.commonName}</h1>
        <p className="text-sm text-stone-600">
          Expires {c.expiresOn} ({relDays(c.expiresOn, today)}) · last DCV {c.dcvOn ?? "unknown"}{" "}
          {dcv.needed ? (
            <span className={`${badge} bg-amber-100 text-amber-900`} title={dcv.ageAtRenewal === null ? "No DCV date recorded" : `DCV will be ${dcv.ageAtRenewal} days old at the next renewal (limit ${dcv.limit})`}>
              Re-validation needed
            </span>
          ) : (
            <span className="text-xs">(reusable at next renewal: {dcv.ageAtRenewal} of {dcv.limit} days)</span>
          )}
        </p>
        {c.currentFingerprint && <p className="mt-1 text-xs text-stone-600 break-all">In use: <span className="font-mono">{formatFingerprint(c.currentFingerprint)}</span></p>}
        {c.newFingerprint && <p className="mt-1 text-xs text-stone-600 break-all">Replacement: <span className="font-mono">{formatFingerprint(c.newFingerprint)}</span></p>}
        {added && <p role="status" className="mt-2 text-sm text-emerald-800">Certificate added. Now add the devices it is installed on.</p>}
      </div>

      <section className={card} aria-label="Devices">
        <h2 className="mb-3 font-semibold">Devices with manual installation ({c.devices.length})</h2>
        {c.devices.length === 0 && <p className="mb-3 text-sm text-stone-600">No devices yet.</p>}
        <ul className="divide-y divide-stone-100">
          {c.devices.map((d) => (
            <li key={d.id} className="grid gap-3 py-3 md:grid-cols-[1.4fr_1fr]" data-testid={`device-${d.id}`}>
              <div className="min-w-0">
                <p className="font-medium break-words [overflow-wrap:anywhere]">
                  {d.name} <span className="text-sm font-normal break-all text-stone-500">· {d.client}</span>
                </p>
                <p className="text-xs text-stone-600 break-all">
                  {showEndpoint(d.host, d.port) || "no host"} {d.owner && <>· owner {d.owner}</>}
                </p>
                {d.steps && <pre className="mt-1 whitespace-pre-wrap font-sans text-xs text-stone-700">{d.steps}</pre>}
                <div className="mt-2 flex flex-wrap gap-2">
                  <details className="w-full">
                    <summary className="cursor-pointer text-xs font-medium text-emerald-800">Edit device</summary>
                    <div className="mt-2">
                      <DeviceForm
                        action={updateDevice}
                        name={`Edit ${d.name}`}
                        submit="Save device"
                        clients={clients}
                        initial={{ id: d.id, client: d.client, name: d.name, host: d.host, port: String(d.port), steps: d.steps, owner: d.owner }}
                      />
                    </div>
                  </details>
                  <form action={deleteDevice}>
                    <input type="hidden" name="id" value={d.id} />
                    <ConfirmButton message={`Delete device “${d.name}”? Its past installation records stay in the report.`} className={btnDanger} label={`Delete ${d.name}`}>
                      Delete device
                    </ConfirmButton>
                  </form>
                </div>
              </div>
              <DeviceCheck d={checkInfo(d, c, today)} />
            </li>
          ))}
        </ul>
        <div className="mt-4 border-t border-stone-100 pt-4">
          <h3 className="mb-2 text-sm font-semibold">Add device</h3>
          <DeviceForm action={addDevice} name="Add device" submit="Add device" clients={clients} initial={{ ...EMPTY_DEVICE, certificateId: c.id }} />
        </div>
      </section>

      <section className={card} aria-label="Projected renewals">
        <h2 className="font-semibold">Projected renewals — next 24 months</h2>
        <p className="mb-3 text-xs text-stone-600">
          Each renewal happens {c.windowDays} days before expiry (at most half the certificate&apos;s lifetime) and the new certificate gets the longest lifetime allowed on that date.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px]">
            <thead className="border-b border-stone-200">
              <tr>
                <th className={th}>Renew on</th>
                <th className={th}>Rule</th>
                <th className={th}>New expiry</th>
                <th className={th}>DCV</th>
                <th className={th}>Manual swaps</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {plan.map((r) => (
                <tr key={r.renewOn}>
                  <td className={td}>
                    {r.renewOn} {r.overdue && <span className={`${badge} bg-red-100 text-red-800`}>Overdue</span>}
                  </td>
                  <td className={td}>{r.rule}</td>
                  <td className={td}>{r.newExpiresOn}</td>
                  <td className={td}>{r.dcvNeeded ? <span className={`${badge} bg-amber-100 text-amber-900`}>Re-validation needed</span> : "reuse"}</td>
                  <td className={td}>{c.devices.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card} aria-label="Edit certificate section">
        <h2 className="mb-3 font-semibold">Edit certificate</h2>
        <CertForm
          action={updateCert}
          name="Edit certificate"
          submit="Save certificate"
          initial={{ id: c.id, commonName: c.commonName, expiresOn: c.expiresOn, dcvOn: c.dcvOn ?? "", lifetimeRule: c.lifetimeRule, windowDays: String(c.windowDays), currentFingerprint: c.currentFingerprint ? formatFingerprint(c.currentFingerprint) : "", newFingerprint: c.newFingerprint ? formatFingerprint(c.newFingerprint) : "", notes: c.notes }}
        />
        <form action={deleteCert} className="mt-4 border-t border-stone-100 pt-4">
          <input type="hidden" name="id" value={c.id} />
          <ConfirmButton message={`Delete “${c.commonName}”, its devices and its installation records?`} className={btnDanger}>
            Delete certificate
          </ConfirmButton>
        </form>
      </section>
    </div>
  );
}
