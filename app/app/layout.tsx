import Link from "next/link";
import { requireUser } from "@/lib/supabase/server";
import { Logo } from "@/components/ui";

const NAV = [["/app", "Portfolio"], ["/app/discover", "Discover"], ["/app/conflicts", "Conflicts"], ["/app/billing", "Billing"], ["/app/settings", "Settings"]];

export default async function Layout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  return (
    <div className="min-h-screen md:grid md:grid-cols-[15rem_1fr]">
      <aside className="flex flex-col gap-4 border-b border-ink/10 p-4 md:border-r md:border-b-0">
        <Logo />
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
          {NAV.map(([href, label]) => <Link key={href} href={href} className="rounded-md px-3 py-2 text-sm font-medium hover:bg-ink/5">{label}</Link>)}
        </nav>
        <div className="mt-auto grid gap-2">
          <p className="truncate text-xs text-ink/60">{user.email}</p>
          <form action="/auth/signout" method="post"><button className="btn-alt w-full">Sign out</button></form>
        </div>
      </aside>
      <main className="grid min-w-0 content-start gap-6 p-4 md:p-8">{children}</main>
    </div>
  );
}
