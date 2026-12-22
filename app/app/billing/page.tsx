import { requireUser } from "@/lib/supabase/server";
import { FREE, PLANS } from "@/lib/plans";
import { Notice, type Q } from "@/components/ui";
import { DbError } from "@/components/setup";

export const metadata = { title: "Billing" };
export default async function Page({ searchParams }: { searchParams: Q }) {
  const { db, user } = await requireUser();
  const month = new Date(); month.setUTCDate(1); month.setUTCHours(0, 0, 0, 0);
  const count = (kind: string) => db.from("cs_usage").select("*", { count: "exact", head: true }).eq("kind", kind).gte("created_at", month.toISOString());
  const [{ data: sub, error }, analyses, chats] = await Promise.all([
    db.from("cs_subscriptions").select("plan,status").maybeSingle(), count("analysis"), count("chat"),
  ]);
  const paid = sub && ["active", "trialing"].includes(sub.status) ? PLANS.find((p) => p.id === sub.plan) : undefined;
  const current = paid ?? FREE;
  const link = (env: string) => {
    const base = process.env[env];
    if (!base) return null;
    const url = new URL(base);
    url.searchParams.set("client_reference_id", user.id);
    if (user.email) url.searchParams.set("prefilled_email", user.email);
    return url.toString();
  };
  return (
    <>
      <h1 className="text-2xl font-bold">Billing</h1>
      <Notice q={await searchParams} />
      {error && <DbError />}
      <div className="card text-sm">
        <p>Current plan: <b>{current.name}</b></p>
        <p>Analyses this month: {analyses.count ?? 0} of {current.analyses}</p>
        <p>Assistant messages this month: {chats.count ?? 0} of {current.messages}</p>
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {PLANS.map((p) => (
          <div key={p.id} className="card grid gap-3">
            <h2 className="font-semibold">{p.name}</h2>
            <p className="text-3xl font-bold">${p.price}<span className="text-sm font-normal"> / month</span></p>
            <ul className="text-sm text-ink/70"><li>{p.analyses} case analyses a month</li><li>{p.messages} assistant messages a month</li></ul>
            {current.id === p.id ? <p className="text-sm font-semibold">Your plan</p>
              : paid ? <p className="text-sm text-ink/60">Contact support to change plans.</p>
              : link(p.linkEnv) ? <a className="btn" href={link(p.linkEnv)!}>Choose {p.name}</a>
              : <p className="text-sm text-ink/60">Payment link not configured.</p>}
          </div>
        ))}
      </div>
      <p className="text-xs text-ink/60">Your plan changes once Stripe confirms payment, which can take a minute.</p>
    </>
  );
}
