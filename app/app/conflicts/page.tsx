import { requireUser } from "@/lib/supabase/server";
import { addParty, deleteParty } from "@/lib/actions";
import { Notice, type Q } from "@/components/ui";
import { DbError } from "@/components/setup";

export const metadata = { title: "Conflicts" };
export default async function Page({ searchParams }: { searchParams: Q }) {
  const { db } = await requireUser();
  const { data, error } = await db.from("cs_parties").select("*").order("name");
  return (
    <>
      <h1 className="text-2xl font-bold">Conflict register</h1>
      <Notice q={await searchParams} />
      {error && <DbError />}
      <form action={addParty} className="card flex flex-wrap gap-2">
        <input className="field max-w-xs" name="name" placeholder="Person or company" aria-label="Name" required minLength={2} />
        <select className="field max-w-48" name="relationship" aria-label="Relationship">
          <option value="client">Client</option><option value="former_client">Former client</option><option value="adverse">Adverse party</option><option value="other">Other</option>
        </select>
        <button className="btn">Add</button>
      </form>
      <div className="card grid gap-2 text-sm">
        {!data?.length && <p className="text-ink/60">Add clients and related parties to check matters against them.</p>}
        {data?.map((p) => (
          <form key={p.id} action={deleteParty} className="flex items-center justify-between gap-3">
            <input type="hidden" name="id" value={p.id} />
            <span>{p.name} <span className="text-ink/60">· {p.relationship.replace("_", " ")}</span></span>
            <button className="underline">Remove</button>
          </form>
        ))}
      </div>
    </>
  );
}
