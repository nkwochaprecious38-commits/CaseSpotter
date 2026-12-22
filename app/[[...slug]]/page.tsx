import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PAGES } from "@/lib/site/pages";
import { Render } from "@/components/site/sections";
import { Header, Reveal } from "@/components/site/client";
import { Footer } from "@/components/site/footer";

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(PAGES).map((p) => ({ slug: p ? p.split("/") : [] }));
type P = { params: Promise<{ slug?: string[] }> };
const get = async (params: P["params"]) => PAGES[((await params).slug ?? []).join("/")];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const page = await get(params);
  return page ? { title: page.title } : {};
}

export default async function SitePage({ params }: P) {
  const page = await get(params);
  if (!page) notFound();
  return (
    <div className={page.dark ? "site dark" : "site"}>
      <Header />
      <main>{page.sections.map((s, i) => <Render key={i} s={s} />)}</main>
      <Footer tagline={page.tagline} cta={page.cta ?? "Get in touch"} />
      <Reveal />
    </div>
  );
}
