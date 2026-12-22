import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/supabase/server";
import { askAssistant, deleteMatter, setPlaintiffStatus, updateMatter } from "@/lib/actions";
import { valuate, usd } from "@/lib/money";
import { findConflicts } from "@/lib/conflicts";
import { STAGES } from "@/lib/areas";
import { Notice, type Q } from "@/components/ui";

export const metadata = { title: "Matter" };
const LISTS = [["legal_theories", "Legal theories"], ["evidence", "Evidence"], ["risks", "Risks"], ["next_steps", "Next steps"]] as const;

export default async function Page({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Q }) {
  const { id } = await params;
  const { db } = await requireUser();
  const { data: m } = await db.from("cs_matters").select("*").eq("id", id).maybeSingle();
  if (!m) notFound();
  const [{ data: parties }, { data: plaintiffs }, { data: messages }] = await Promise.all([
    db.from("cs_parties").select("*"),
    db.from("cs_plaintiffs").select("*").eq("matter_id", id).order("created_at", { ascending: false }),
    db.from("cs_messages").select("*").eq("matter_id", id).order("created_at"),
  ]);
  const v = valuate(m);
  const hits = findConflicts(m.defendant, parties ?? []);
  const intakeUrl = `${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/intake/${m.intake_token}`;
  const num = (name: string, label: string, value: number, step = "1") => (
    <label className="label">{label}<input className="field" type="number" name={name} min={0} step={step} defaultValue={value} required /></label>
  );
  return (
    <>
      <div><h1 className="text-2xl font-bold">{m.title}</h1><p className="text-sm text-ink/60">{m.practice_area}{m.defendant && ` · ${m.defendant}`}</p></div>
      <Notice q={await searchParams} />
      <section className={`rounded-md px-3 py-2 text-sm ${hits.length ? "bg-amber-50" : "bg-ink/5"}`}>
        {hits.length ? <>Possible conflict: {hits.map((h) => `${h.name} (${h.relationship.replace("_", " ")})`).join(", ")}</> : <>No name matches in your <Link className="underline" href="/app/conflicts">conflict register</Link>. This is not a full conflicts clearance.</>}
      </section>
      {(m.summary || m.analysis) && (
        <section className="card grid gap-3 text-sm">
          <p className="whitespace-pre-wrap">{m.summary}</p>
          {m.analysis && <p>Screening strength: <b className="capitalize">{m.analysis.strength}</b></p>}
          {m.analysis && LISTS.map(([k, label]) => (
            <div key={k}><h3 className="font-semibold">{label}</h3><ul className="list-disc pl-5">{(m.analysis[k] as string[]).map((x, i) => <li key={i}>{x}</li>)}</ul></div>
          ))}
        </section>
      )}
      <div className="grid gap-4 sm:grid-cols-4">
        {[["Gross exposure", v.gross], ["Expected recovery", v.expected], ["Projected fees", v.fees], ["Net of costs", v.net]].map(([k, n]) => (
          <div key={k} className="card"><p className="text-sm text-ink/60">{k}</p><p className="text-xl font-bold">{usd(n as number)}</p></div>
        ))}
      </div>
      <form action={updateMatter} className="card grid gap-3 sm:grid-cols-3">
        <input type="hidden" name="id" value={m.id} />
        <label className="label">Stage<select className="field capitalize" name="stage" defaultValue={m.stage}>{STAGES.map((s) => <option key={s}>{s}</option>)}</select></label>
        {num("class_size", "Class size", m.class_size)}
        {num("damages_per_member", "Damages per member ($)", m.damages_per_member_cents / 100, "0.01")}
        {num("win_probability_pct", "Win probability (%)", m.win_probability_pct)}
        {num("fee_pct", "Contingency fee (%)", m.fee_pct)}
        {num("estimated_costs", "Estimated costs ($)", m.estimated_costs_cents / 100, "0.01")}
        <label className="flex items-center gap-2 text-sm sm:col-span-3"><input type="checkbox" name="intake_open" defaultChecked={m.intake_open} />Accept plaintiff submissions</label>
        {m.intake_open && <p className="text-sm break-all sm:col-span-3">Intake link: <a className="underline" href={intakeUrl}>{intakeUrl}</a></p>}
        <button className="btn sm:col-start-1">Save changes</button>
      </form>
      <section className="card grid gap-3">
        <h2 className="font-semibold">Plaintiffs ({plaintiffs?.length ?? 0})</h2>
        {plaintiffs?.map((p) => (
          <div key={p.id} className="border-t border-ink/10 pt-3 text-sm">
            <p><b>{p.full_name}</b> · {p.email}</p><p className="whitespace-pre-wrap text-ink/70">{p.statement}</p>
            <form action={setPlaintiffStatus} className="mt-2 flex gap-2">
              <input type="hidden" name="id" value={p.id} />
              <select key={p.status} className="field max-w-40" name="status" defaultValue={p.status} aria-label="Status">{["new", "qualified", "rejected", "retained"].map((s) => <option key={s}>{s}</option>)}</select>
              <button className="btn-alt">Update</button>
            </form>
          </div>
        ))}
      </section>
      <section className="card grid gap-3">
        <h2 className="font-semibold">Matter assistant</h2>
        {messages?.map((x) => <p key={x.id} className={`rounded-md p-3 text-sm whitespace-pre-wrap ${x.role === "user" ? "bg-ink/5" : "border border-brand/50"}`}>{x.content}</p>)}
        <form action={askAssistant} className="flex gap-2">
          <input type="hidden" name="id" value={m.id} />
          <input className="field" name="question" placeholder="Ask about this matter" aria-label="Question" required maxLength={4000} />
          <button className="btn">Ask</button>
        </form>
      </section>
      <details className="text-sm">
        <summary className="cursor-pointer">Delete matter</summary>
        <form action={deleteMatter} className="mt-2"><input type="hidden" name="id" value={m.id} /><button className="btn-alt">Permanently delete this matter and its plaintiffs</button></form>
      </details>
    </>
  );
}
