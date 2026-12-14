import Link from "next/link";
import { certsWithDevices } from "@/lib/queries";
import { today as todayFn } from "@/lib/dates";
import { dcvStatus, projectRenewals } from "@/lib/rules";
import { relDays } from "@/lib/view";
import { CertForm, EMPTY_CERT } from "../components/cert-form";
import { createCert } from "../actions";
import { badge, card, td, th } from "../ui";

export const dynamic = "force-dynamic";

export default async function CertificatesPage() {
  const today = todayFn();
  const certs = await certsWithDevices();
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold tracking-tight">Certificates</h1>
      {certs.length > 0 && (
        <div className={`${card} overflow-x-auto p-0 sm:p-0`}>
          <table className="w-full min-w-[640px]">
            <thead className="border-b border-stone-200">
              <tr>
                <th className={th}>Certificate</th>
                <th className={th}>Expires</th>
                <th className={th}>Next renewal</th>
                <th className={th}>Devices</th>
                <th className={th}>DCV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {certs.map((c) => {
                const next = projectRenewals(c, today)[0];
                const dcv = dcvStatus(c, today);
                const clients = new Set(c.devices.map((d) => d.client)).size;
                return (
                  <tr key={c.id}>
                    <td className={`${td} break-all`}>
                      <Link href={`/certificates/${c.id}`} className="font-medium text-emerald-800 hover:underline">
                        {c.commonName}
                      </Link>
                    </td>
                    <td className={td}>
                      {c.expiresOn} <span className="text-xs text-stone-500">({relDays(c.expiresOn, today)})</span>
                    </td>
                    <td className={td}>{next ? next.renewOn : "—"}</td>
                    <td className={td}>
                      {c.devices.length} <span className="text-xs text-stone-500">({clients} client{clients === 1 ? "" : "s"})</span>
                    </td>
                    <td className={td}>
                      {dcv.needed ? <span className={`${badge} bg-amber-100 text-amber-900`}>Re-validation needed</span> : <span className="text-xs text-stone-600">reusable until renewal</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <section className={card} aria-label="Add certificate section">
        <h2 className="mb-3 font-semibold">Add certificate</h2>
        <CertForm action={createCert} initial={EMPTY_CERT} submit="Add certificate" name="Add certificate" />
      </section>
    </div>
  );
}
