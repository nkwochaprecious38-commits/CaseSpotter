import Link from "next/link";
import { Carousel, ContactForm, Publications } from "./client";
import { Columns, Courtroom, Globe, Icon, Radar, Screen, Tower, Waves } from "./art";
import { PUBLICATIONS } from "@/lib/site/publications";
import { FREE, PLANS } from "@/lib/plans";

export type CTA = [label: string, href: string];
export type Item = { t: string; d?: string; icon?: string; k?: string; href?: string; list?: string[] };
export type Art = "globe" | "columns" | "court" | "tower" | "radar" | "pipeline" | "portfolio" | "assistant" | "report";
export type Section =
  | { type: "hero"; title: string; lead?: string; body?: string; cta?: CTA[]; layout?: "orbit" | "side"; media?: Art; words?: string[] }
  | { type: "marquee"; items: string[] }
  | { type: "audience"; title: string; items: Item[] }
  | { type: "textRow"; title: string; paras: string[]; bold?: string; band?: boolean }
  | { type: "split"; title: string; paras?: string[]; checks?: string[]; after?: string; art: Art; flip?: boolean; cta?: CTA[] }
  | { type: "statement"; title: string; body?: string; kicker?: string; cta?: CTA[] }
  | { type: "layers"; items: Item[] }
  | { type: "stats"; title?: string; items: [string, string][]; tone?: "purple" }
  | { type: "cards"; title?: string; intro?: string; items: Item[]; tone?: "beige" | "plain" | "shade"; cols?: number; numbered?: boolean }
  | { type: "framed"; items: Item[]; result?: [string, string] }
  | { type: "accordion"; title: string; body?: string; items: Item[]; art?: Art; cta?: CTA[] }
  | { type: "expanders"; items: (Item & { intro: string })[] }
  | { type: "slider"; title?: string; intro?: string; items: Item[]; cta?: CTA[] }
  | { type: "quote"; art: Art; title: string; by: string }
  | { type: "benefits"; title: string; items: string[] }
  | { type: "compare"; title?: string; intro?: string; before: [string, string[]]; after: string[] }
  | { type: "rows"; title: string; body: string; items: Item[] }
  | { type: "banner"; kicker: string; title: string; body: string; cta: CTA }
  | { type: "articles"; kicker?: string; title: string; body?: string; limit: number }
  | { type: "areas"; items: Item[] }
  | { type: "publications" }
  | { type: "columns3"; title: string; items: Item[] }
  | { type: "faq"; groups: [string, [string, string][]][] }
  | { type: "contact"; title: string; paras: string[]; facts: [string, string][] }
  | { type: "apply"; title: string; body: string; checks: string[] }
  | { type: "pricing" }
  | { type: "duo"; items: Art[] }
  | { type: "prose"; blocks: [string, string[]][] };

// *word* in a heading draws the highlighter underline.
export const Mark = ({ s }: { s: string }) => <>{s.split("*").map((p, i) => (i % 2 ? <mark key={i}>{p}</mark> : p))}</>;

const Buttons = ({ cta }: { cta?: CTA[] }) => cta && (
  <div className="btns">{cta.map(([l, h], i) => <Link key={l} href={h} className={i ? "b b-line" : "b"}>{l}</Link>)}</div>
);
const Visual = ({ art }: { art: Art }) =>
  art === "globe" ? <Globe /> : art === "columns" ? <Columns /> : art === "court" ? <Courtroom /> : art === "tower" ? <Tower /> : art === "radar" ? <Radar /> : <Screen kind={art} />;
const Checks = ({ items, boxed }: { items: string[]; boxed?: boolean }) => <ul className={boxed ? "checks boxed" : "checks"}>{items.map((c) => <li key={c}>{c}</li>)}</ul>;
const Head = ({ title, intro, center }: { title?: string; intro?: string; center?: boolean }) => title && (
  <div className={center ? "head center" : "head"}><h2><Mark s={title} /></h2>{intro && <p>{intro}</p>}</div>
);
const Dropdown = ({ t, d, list }: Item) => (
  <details className="row"><summary>{t}</summary>{d && <p>{d}</p>}{list && <Checks items={list} />}</details>
);

export function Render({ s }: { s: Section }) {
  switch (s.type) {
    case "hero":
      return (
        <section className={`hero ${s.layout ?? ""}`}>
          {s.words && <div className="hero-orbit" aria-hidden="true"><Waves flip />{s.words.map((w) => <span key={w}>{w}</span>)}</div>}
          <div className="hero-text">
            <h1><Mark s={s.title} /></h1>
            <div>
              {s.lead && <p className="lead">{s.lead}</p>}
              {s.body && <p>{s.body}</p>}
              <Buttons cta={s.cta} />
            </div>
          </div>
          {s.media && <div className="hero-media"><Visual art={s.media} /></div>}
        </section>
      );
    case "marquee":
      return <section className="marquee" aria-label="Sources"><div>{[...s.items, ...s.items].map((x, i) => <span key={i} aria-hidden={i >= s.items.length}>{x}</span>)}</div></section>;
    case "audience":
      return (
        <section className="wrap">
          <Head title={s.title} />
          <div className="two">
            {s.items.map((c) => (
              <Link key={c.t} href={c.href!} className="aud">
                <div className="aud-img"><Visual art={c.k as Art} /></div>
                <h3>{c.t}<span>→</span></h3><p>{c.d}</p>
              </Link>
            ))}
          </div>
        </section>
      );
    case "textRow":
      return (
        <section className={s.band ? "band" : ""}>
          <div className="wrap textrow"><h2><Mark s={s.title} /></h2><div>{s.paras.map((p) => <p key={p}>{p}</p>)}{s.bold && <p><b>{s.bold}</b></p>}</div></div>
        </section>
      );
    case "split":
      return (
        <section className={`wrap split ${s.flip ? "flip" : ""}`}>
          <div className="split-art"><Visual art={s.art} /></div>
          <div>
            <h2><Mark s={s.title} /></h2>
            {s.paras?.map((p) => <p key={p}>{p}</p>)}
            {s.checks && <Checks items={s.checks} />}
            {s.after && <p>{s.after}</p>}
            <Buttons cta={s.cta} />
          </div>
        </section>
      );
    case "statement":
      return (
        <section className="statement">
          <Waves />
          <div>{s.kicker && <p className="big">{s.kicker}</p>}<h2><Mark s={s.title} /></h2>{s.body && <p>{s.body}</p>}<Buttons cta={s.cta} /></div>
          <Waves flip />
        </section>
      );
    case "layers":
      return (
        <section className="wrap">
          <div className="layers">
            {s.items.map((x, i) => (
              <div key={x.t} className={`layer l${i}`}><small>{x.k}</small><h3>{x.t}</h3><p>{x.d}</p></div>
            ))}
          </div>
        </section>
      );
    case "stats":
      return (
        <section className={s.tone === "purple" ? "purple" : ""}>
          <div className="wrap">
            <Head title={s.title} center />
            <div className={`stats n${s.items.length}`}>{s.items.map(([n, l]) => <div key={l}><b>{n}</b><p>{l}</p></div>)}</div>
          </div>
        </section>
      );
    case "cards":
      return (
        <section className={s.tone === "beige" ? "band" : ""}>
          <div className="wrap">
            <Head title={s.title} intro={s.intro} />
            <div className={`cards c${s.cols ?? 3} ${s.tone ?? ""}`}>
              {s.items.map((x, i) => (
                <article key={x.t}>
                  {s.numbered ? <span className="num">{String(i + 1).padStart(2, "0")}</span> : x.icon ? <Icon n={x.icon} /> : <small>{x.k}</small>}
                  <div><h3>{x.t}</h3><p>{x.d}</p></div>
                </article>
              ))}
            </div>
          </div>
        </section>
      );
    case "framed":
      return (
        <section className="wrap">
          <div className="framed">
            {s.items.map((x) => <article key={x.t}><Icon n={x.icon!} /><div><h3>{x.t}</h3><p>{x.d}</p></div></article>)}
            {s.result && <footer><b>{s.result[0]}</b><p>{s.result[1]}</p></footer>}
          </div>
        </section>
      );
    case "accordion":
      return (
        <section className="wrap acc">
          <Head title={s.title} intro={s.body} />
          <div className="acc-body">
            {s.art && <div className="split-art"><Visual art={s.art} /></div>}
            <div>{s.items.map((x) => <Dropdown key={x.t} {...x} />)}<Buttons cta={s.cta} /></div>
          </div>
        </section>
      );
    case "expanders":
      return (
        <section className="wrap expanders">
          {s.items.map((x) => (
            <details key={x.t} open>
              <summary><span><h3>{x.t}</h3><b>{x.d}</b></span><span>{x.intro}</span><i>+</i></summary>
              <Checks items={x.list!} boxed />
            </details>
          ))}
        </section>
      );
    case "slider":
      return (
        <section className="slider">
          <div className="wrap"><Head title={s.title} intro={s.intro} center={!!s.cta} /><Buttons cta={s.cta} /></div>
          <Carousel>
            {s.items.map((x) => <article key={x.t}><small>{x.k}</small><h3>{x.t}</h3><p>{x.d}</p>{x.list && <ul>{x.list.map((l) => <li key={l}>{l}</li>)}</ul>}</article>)}
          </Carousel>
        </section>
      );
    case "quote":
      return <section className="wrap split quote"><div className="split-art"><Visual art={s.art} /></div><div><blockquote><Mark s={s.title} /></blockquote><p>{s.by}</p></div></section>;
    case "benefits":
      return <section className="wrap textrow"><h2><Mark s={s.title} /></h2><Checks items={s.items} boxed /></section>;
    case "compare":
      return (
        <section className="wrap">
          <Head title={s.title} intro={s.intro} />
          <div className="compare">
            <div><b>{s.before[0]}</b>{s.before[1].map((x) => <p key={x}>{x}</p>)}</div>
            <div><img src="/logo-wordmark.png" alt="With CaseSpotter" /><Checks items={s.after} boxed /></div>
          </div>
        </section>
      );
    case "rows":
      return (
        <section className="wrap textrow">
          <div><h2><Mark s={s.title} /></h2><p>{s.body}</p></div>
          <div className="iconrows">{s.items.map((x) => <div key={x.t}><Icon n={x.icon!} /><p><b>{x.t}</b><br />{x.d}</p></div>)}</div>
        </section>
      );
    case "banner":
      return (
        <section className="banner-wrap">
          <div className="wrap banner">
            <div><small>{s.kicker}</small><h2>{s.title}</h2><p>{s.body}</p><Buttons cta={[s.cta]} /></div>
            <Icon n="doc" className="icon huge" />
          </div>
        </section>
      );
    case "articles":
      return (
        <section className="wrap">
          {s.kicker && <small>{s.kicker}</small>}
          <Head title={s.title} intro={s.body} />
          <div className="cards c3 articles">
            {PUBLICATIONS.slice(0, s.limit).map((p, i) => (
              <Link key={p.slug} href={`/research/${p.slug}`}>
                <div className={`thumb t${i % 3}`}><Icon n={p.icon} /></div>
                <small>{p.date}</small><h3>{p.title}</h3><p>{p.dek}</p><small>{p.category}</small>
              </Link>
            ))}
          </div>
        </section>
      );
    case "areas":
      return (
        <section className="wrap">
          <div className="areas">
            {s.items.map((x) => <article key={x.t} id={x.icon}><div className="area-img"><Icon n={x.icon!} /></div><h3>{x.t}</h3><p>{x.d}</p></article>)}
          </div>
        </section>
      );
    case "publications":
      return <section className="wrap"><Head title="*Publications*" /><Publications items={PUBLICATIONS.map(({ slug, date, category, title, dek }) => ({ slug, date, category, title, dek }))} /></section>;
    case "columns3":
      return <section className="wrap"><Head title={s.title} /><div className="cols3">{s.items.map((x) => <div key={x.t}><b>{x.t}</b><p>{x.d}</p></div>)}</div></section>;
    case "faq":
      return (
        <section className="wrap faq">
          {s.groups.map(([g, qs]) => <div key={g}><p className="faq-g">{g}</p>{qs.map(([q, a]) => <details key={q} open><summary>{q}</summary><p>{a}</p></details>)}</div>)}
        </section>
      );
    case "contact":
      return (
        <section className="hero contact">
          <div className="wrap two">
            <div><h1><Mark s={s.title} /></h1>{s.paras.map((p) => <p key={p}>{p}</p>)}<ul className="facts">{s.facts.map(([a, b]) => <li key={b}><b>{a}</b> {b}</li>)}</ul></div>
            <ContactForm />
          </div>
        </section>
      );
    case "apply":
      return (
        <section className="wrap two apply">
          <div><h2><Mark s={s.title} /></h2><p>{s.body}</p><Checks items={s.checks} /></div>
          <ContactForm button="Request access" />
        </section>
      );
    case "pricing":
      return <Pricing />;
    case "duo":
      return <section className="band"><div className="wrap two duo">{s.items.map((a) => <div key={a} className="split-art"><Visual art={a} /></div>)}</div></section>;
    case "prose":
      return <section className="wrap prose">{s.blocks.map(([h, ps]) => <div key={h}><h2>{h}</h2>{ps.map((p) => <p key={p}>{p}</p>)}</div>)}</section>;
  }
}

export function Pricing() {
  return (
    <section className="wrap pricing">
      <div className="free">
        <div><small>Free</small><b>$0</b><p>Try the workspace: {FREE.analyses} case analyses and {FREE.messages} assistant messages every month.</p></div>
        <Link className="b" href="/signup">Start free</Link>
      </div>
      <div className="plans">
        {PLANS.map((p, i) => (
          <div key={p.id} className={i === 1 ? "plan hot" : "plan"}>
            <small>{p.name}</small><b>${p.price}<em>/month</em></b>
            <p>{["For solo and small practices starting a pipeline.", "For firms actively building a docket.", "For teams screening matters at volume."][i]}</p>
            <ul className="checks">
              <li>{p.analyses} case analyses a month</li><li>{p.messages} assistant messages a month</li>
              <li>Portfolio dashboard and valuation</li><li>Conflict register</li><li>Plaintiff intake links</li>
            </ul>
            <Link className="b" href="/signup">Choose {p.name}</Link>
          </div>
        ))}
      </div>
      <p className="fine">Create an account, then pay securely through Stripe from your Billing page.</p>
    </section>
  );
}
