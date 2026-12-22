import Link from "next/link";

export const Logo = () => (
  <Link href="/" className="flex items-center gap-2" aria-label="CaseSpotter home">
    <img src="/logo-mark.png" alt="" className="h-9 w-auto" />
    <img src="/logo-wordmark.png" alt="CaseSpotter" className="h-6 w-auto" />
  </Link>
);

export function Notice({ q }: { q: { error?: string; ok?: string } }) {
  if (!q.error && !q.ok) return null;
  return (
    <p role="status" className={`rounded-md px-3 py-2 text-sm ${q.error ? "bg-red-50 text-red-800" : "bg-emerald-50 text-emerald-800"}`}>
      {q.error ?? q.ok}
    </p>
  );
}

export function AuthShell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto grid min-h-screen max-w-sm content-center gap-5 px-4 py-10">
      <Logo />
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </main>
  );
}
export type Q = Promise<{ error?: string; ok?: string }>;
