import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { valuate, usd } from "@/lib/money";
import { STAGES } from "@/lib/areas";
import { DbError } from "@/components/setup";

export const metadata = { title: "Portfolio" };
export default async function Page() {
  const { db } = await requireUser();
  const { data, error } = await db.from("cs_matters").select("*").order("created_at", { ascending: false });
  const matters = data ?? [];
  const active = matters.filter((m) => m.stage !== "closed");
  const totals = active.map(valuate).reduce((a, v) => ({ expected: a.expected + v.expected, net: a.net + v.net }), { expected: 0, net: 0 });
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Portfolio</h1>
        <Link className="btn" href="/app/discover">New matter</Link>
      </div>
      {error && <DbError />}
      <div className="grid gap-4 sm:grid-cols-3">
        {[["Active matters", String(active.length)], ["Expected recovery", usd(totals.expected)], ["Projected net fees", usd(totals.net)]].map(([k, v]) => (
          <div key={k} className="card"><p className="text-sm text-ink/60">{k}</p><p className="text-2xl font-bold">{v}</p></div>
        ))}
      </div>
      <div className="card flex flex-wrap gap-4 text-sm">
        {STAGES.map((s) => <span key={s} className="capitalize">{s}: <b>{matters.filter((m) => m.stage === s).length}</b></span>)}
      </div>
      <div className="card overflow-x-auto">
        {matters.length === 0 ? <p className="text-sm text-ink/60">No matters yet. Start on the Discover page.</p> : (
          <table className="w-full text-left text-sm">
            <thead><tr className="text-ink/60"><th className="py-2">Matter</th><th>Area</th><th>Stage</th><th>Expected</th></tr></thead>
            <tbody>
              {matters.map((m) => (
                <tr key={m.id} className="border-t border-ink/10">
                  <td className="py-2 pr-3"><Link className="font-medium underline" href={`/app/matters/${m.id}`}>{m.title}</Link></td>
                  <td className="pr-3">{m.practice_area}</td><td className="pr-3 capitalize">{m.stage}</td><td>{usd(valuate(m).expected)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
