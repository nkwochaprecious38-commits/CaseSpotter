import Link from "next/link";
import { requestReset } from "@/lib/actions";
import { AuthShell, Notice, type Q } from "@/components/ui";

export const metadata = { title: "Reset password" };
export default async function Page({ searchParams }: { searchParams: Q }) {
  return (
    <AuthShell title="Reset your password">
      <Notice q={await searchParams} />
      <form action={requestReset} className="grid gap-3">
        <label className="label">Email<input className="field" type="email" name="email" required /></label>
        <button className="btn">Send reset link</button>
      </form>
      <Link className="text-sm underline" href="/login">Back to sign in</Link>
    </AuthShell>
  );
}
