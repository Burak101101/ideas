import Reconciler from "./reconciler";

export default function Home() {
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-6">
      <section>
        <h1 className="text-2xl font-bold">Check a commission invoice against your reservations</h1>
        <p className="mt-1 max-w-3xl text-sm text-ink/70">
          Load the agency&apos;s commission invoice and your property system&apos;s reservation export as CSV. Lines are matched by
          reservation number; commission on cancelled or no-show stays, longer stays than you recorded, a higher base amount or a
          rate above your contract is flagged so you can send a dispute list.
        </p>
      </section>
      <Reconciler />
    </main>
  );
}
