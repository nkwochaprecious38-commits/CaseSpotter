import Link from "next/link";
import { signIn } from "@/lib/actions";
import { AuthShell, Notice, type Q } from "@/components/ui";

export const metadata = { title: "Sign in" };
export default async function Page({ searchParams }: { searchParams: Q }) {
  return (
    <AuthShell title="Sign in">
      <Notice q={await searchParams} />
      <form action={signIn} className="grid gap-3">
        <label className="label">Email<input className="field" type="email" name="email" autoComplete="email" required /></label>
        <label className="label">Password<input className="field" type="password" name="password" autoComplete="current-password" required /></label>
        <button className="btn">Sign in</button>
      </form>
      <p className="text-sm"><Link className="underline" href="/forgot-password">Forgot password?</Link> · <Link className="underline" href="/signup">Get started</Link></p>
    </AuthShell>
  );
}
