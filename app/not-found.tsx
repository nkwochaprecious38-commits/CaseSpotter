import Link from "next/link";
export default function NotFound() {
  return <main className="mx-auto grid min-h-screen max-w-md content-center gap-4 px-4 text-center"><h1 className="display text-4xl">Page not found</h1><Link className="btn" href="/">Back to home</Link></main>;
}
