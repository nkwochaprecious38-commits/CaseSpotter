import Link from "next/link";
import { signUp } from "@/lib/actions";
import { AuthShell, Notice, type Q } from "@/components/ui";

export const metadata = { title: "Get started" };
export default async function Page({ searchParams }: { searchParams: Q }) {
  return (
    <AuthShell title="Get started">
      <Notice q={await searchParams} />
      <form action={signUp} className="grid gap-3">
        <label className="label">Full name<input className="field" name="full_name" autoComplete="name" required maxLength={120} /></label>
        <label className="label">Work email<input className="field" type="email" name="email" autoComplete="email" required /></label>
        <label className="label">Password<input className="field" type="password" name="password" autoComplete="new-password" minLength={8} required /></label>
        <button className="btn">Create account</button>
      </form>
      <p className="text-sm">Already registered? <Link className="underline" href="/login">Sign in</Link></p>
    </AuthShell>
  );
}
