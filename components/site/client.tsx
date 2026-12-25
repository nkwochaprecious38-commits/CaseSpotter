"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { enquire, type FormState } from "@/lib/site/enquire";

const NAV = [["Law Firms", "/law-firms"], ["Insurance", "/insurance"], ["Research", "/research"], ["Pricing", "/pricing"]];
const COMPANY = [["About", "/company/about"], ["Partnerships", "/partnerships"], ["Careers", "/company/careers"], ["Newsroom", "/company/newsroom"], ["Events", "/company/events"], ["FAQ", "/faq"], ["Contact", "/contact"]];

export function Header() {
  const [open, setOpen] = useState(false);
  const [drop, setDrop] = useState(false);
  const close = () => { setOpen(false); setDrop(false); };
  return (
    <header className={`hdr ${open ? "is-open" : ""}`}>
      <Link href="/" className="brand" onClick={close} aria-label="CaseSpotter home">
        <img className="on-light" src="/logo-mark.png" alt="" /><img className="on-light" src="/logo-wordmark.png" alt="CaseSpotter" />
        <img className="on-dark" src="/logo-mark-light.png" alt="" /><img className="on-dark" src="/logo-wordmark-light.png" alt="CaseSpotter" />
      </Link>
      <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}><span /><span /></button>
      <div className="hdr-menu">
        <nav>
          {NAV.map(([l, h]) => <Link key={h} href={h} onClick={close}>{l}</Link>)}
          <div className="drop" onMouseLeave={() => setDrop(false)}>
            <button onClick={() => setDrop(!drop)} aria-expanded={drop}>Company <i /></button>
            <div className={drop ? "drop-list show" : "drop-list"}>{COMPANY.map(([l, h]) => <Link key={h} href={h} onClick={close}>{l}</Link>)}</div>
          </div>
        </nav>
        <div className="hdr-cta">
          <Link href="/login" className="signin">Sign in</Link>
          <Link href="/signup" className="getstarted">Get started</Link>
        </div>
      </div>
    </header>
  );
}

export function Carousel({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const move = (d: number) => ref.current?.scrollBy({ left: d * 360, behavior: "smooth" });
  return (
    <>
      <div className="track" ref={ref}>{children}</div>
      <div className="arrows"><button onClick={() => move(-1)} aria-label="Previous">←</button><button onClick={() => move(1)} aria-label="Next">→</button></div>
    </>
  );
}

// Fades sections in as they scroll into view; content stays visible without JavaScript.
export function Reveal() {
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.remove("pre"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -40px" });
    document.querySelectorAll(".site main section").forEach((s) => { if (s.getBoundingClientRect().top > innerHeight) { s.classList.add("pre"); io.observe(s); } });
    return () => io.disconnect();
  }, []);
  return null;
}

export function Newsletter() {
  const [state, action, pending] = useActionState<FormState, FormData>(enquire, {});
  return (
    <form action={action} className="news">
      <input type="hidden" name="kind" value="newsletter" />
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <input type="email" name="email" required placeholder="Work email" aria-label="Work email" />
      <button disabled={pending}>Subscribe</button>
      <p role="status">{state.ok ?? state.error}</p>
    </form>
  );
}

export function ContactForm({ button = "Send message" }: { button?: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(enquire, {});
  return (
    <form action={action} className="cform">
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label>Full name<input name="name" required maxLength={160} /></label>
      <label>Work email<input type="email" name="email" required maxLength={200} /></label>
      <label>Firm or company<input name="firm" maxLength={160} /></label>
      <label>How can we help?<textarea name="message" rows={4} maxLength={4000} /></label>
      <button className="b" disabled={pending}>{button}</button>
      <p role="status">{state.ok ?? state.error}</p>
    </form>
  );
}

type Pub = { slug: string; date: string; category: string; title: string; dek: string };
export function Publications({ items }: { items: Pub[] }) {
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const cats = ["All", ...new Set(items.map((i) => i.category))];
  const shown = items.filter((i) => (cat === "All" || i.category === cat) && (i.title + i.dek).toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <div className="filters">
        {cats.map((c) => <button key={c} className={c === cat ? "on" : ""} onClick={() => setCat(c)}>{c}</button>)}
        <input placeholder="Search publications…" aria-label="Search publications" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="pubs">
        <div className="pubrow head"><span>Date</span><span>Category</span><span>Title</span></div>
        {shown.map((p) => (
          <Link key={p.slug} href={`/research/${p.slug}`} className="pubrow"><span>{p.date}</span><span>{p.category}</span><span><b>{p.title}</b><small>{p.dek}</small></span></Link>
        ))}
        {!shown.length && <p className="pubrow">Nothing matches that search.</p>}
      </div>
    </>
  );
}
