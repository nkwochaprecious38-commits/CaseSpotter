import { updatePassword } from "@/lib/actions";
import { AuthShell, Notice, type Q } from "@/components/ui";

export const metadata = { title: "Choose a new password" };
export default async function Page({ searchParams }: { searchParams: Q }) {
  return (
    <AuthShell title="Choose a new password">
      <Notice q={await searchParams} />
      <form action={updatePassword} className="grid gap-3">
        <label className="label">New password<input className="field" type="password" name="password" minLength={8} autoComplete="new-password" required /></label>
        <button className="btn">Update password</button>
      </form>
    </AuthShell>
  );
}
