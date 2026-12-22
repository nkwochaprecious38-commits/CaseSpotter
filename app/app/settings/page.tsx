import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { saveProfile } from "@/lib/actions";
import { Notice, type Q } from "@/components/ui";

export const metadata = { title: "Settings" };
export default async function Page({ searchParams }: { searchParams: Q }) {
  const { db, user } = await requireUser();
  const { data } = await db.from("cs_profiles").select("full_name,firm_name").eq("id", user.id).maybeSingle();
  return (
    <>
      <h1 className="text-2xl font-bold">Settings</h1>
      <Notice q={await searchParams} />
      <form action={saveProfile} className="card grid max-w-md gap-3">
        <label className="label">Full name<input className="field" name="full_name" defaultValue={data?.full_name || user.user_metadata.full_name || ""} maxLength={120} /></label>
        <label className="label">Firm name<input className="field" name="firm_name" defaultValue={data?.firm_name ?? ""} maxLength={160} /></label>
        <button className="btn">Save profile</button>
      </form>
      <p className="text-sm">Signed in as {user.email}. <Link className="underline" href="/reset-password">Change password</Link></p>
    </>
  );
}
