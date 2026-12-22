import Link from "next/link";
import { Logo } from "@/components/ui";

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-4">
      <header className="flex flex-wrap items-center justify-between gap-3 py-5">
        <Logo />
        <nav className="flex gap-2">
          <Link className="btn-alt" href="/login">Sign in</Link>
          <Link className="btn" href="/signup">Get started</Link>
        </nav>
      </header>
    </main>
  );
}
