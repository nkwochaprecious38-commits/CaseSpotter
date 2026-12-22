import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase/server";
import { submitIntake } from "@/lib/actions";
import { AuthShell, Notice, type Q } from "@/components/ui";

export const metadata = { title: "Share your experience", robots: { index: false } };
export default async function Page({ params, searchParams }: { params: Promise<{ token: string }>; searchParams: Q }) {
  const { token } = await params;
  const db = await supabase();
  const { data } = await db.rpc("cs_intake_info", { p_token: token });
  const matter = data?.[0];
  if (!matter) notFound();
  return (
    <AuthShell title={matter.title}>
      <Notice q={await searchParams} />
      <form action={submitIntake} className="grid gap-3">
        <input type="hidden" name="token" value={token} />
        <label className="label">Full name<input className="field" name="full_name" required maxLength={160} /></label>
        <label className="label">Email<input className="field" type="email" name="email" required maxLength={200} /></label>
        <label className="label">What happened?<textarea className="field" name="statement" rows={6} maxLength={4000} /></label>
        <label className="flex gap-2 text-sm"><input type="checkbox" name="consent" required />I agree to share this with the law firm so it can contact me. Sending it does not create an attorney-client relationship.</label>
        <button className="btn">Send</button>
      </form>
    </AuthShell>
  );
}
