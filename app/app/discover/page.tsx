import { analyzeSource, createMatter } from "@/lib/actions";
import { PRACTICE_AREAS } from "@/lib/areas";
import { aiConfigured } from "@/lib/gemini";
import { Notice, type Q } from "@/components/ui";

export const metadata = { title: "Discover" };
const Areas = () => (
  <label className="label">Practice area<select className="field" name="practice_area">{PRACTICE_AREAS.map((a) => <option key={a}>{a}</option>)}</select></label>
);

export default async function Page({ searchParams }: { searchParams: Q }) {
  return (
    <>
      <h1 className="text-2xl font-bold">Discover a case</h1>
      <Notice q={await searchParams} />
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <form action={analyzeSource} className="card grid gap-3">
          <h2 className="font-semibold">Analyze source material</h2>
          {!aiConfigured() && <p className="text-sm text-amber-700">AI analysis is unavailable until a Gemini API key and model are set on the server.</p>}
          <Areas />
          <label className="label">Complaints, filings, notices or news text<textarea className="field" name="source" rows={12} minLength={100} maxLength={40000} required /></label>
          <button className="btn" disabled={!aiConfigured()}>Analyze</button>
          <p className="text-xs text-ink/60">AI output is a screening aid. An attorney must verify it.</p>
        </form>
        <form action={createMatter} className="card grid gap-3">
          <h2 className="font-semibold">Add a matter manually</h2>
          <label className="label">Title<input className="field" name="title" required maxLength={200} /></label>
          <Areas />
          <label className="label">Defendant<input className="field" name="defendant" maxLength={200} /></label>
          <label className="label">Summary<textarea className="field" name="summary" rows={5} /></label>
          <button className="btn">Create matter</button>
        </form>
      </div>
    </>
  );
}
