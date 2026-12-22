import { notFound } from "next/navigation";
import { PUBLICATIONS } from "@/lib/site/publications";
import { Header } from "@/components/site/client";
import { Footer } from "@/components/site/footer";
import { Render } from "@/components/site/sections";

export const dynamicParams = false;
export const generateStaticParams = () => PUBLICATIONS.map(({ slug }) => ({ slug }));
type P = { params: Promise<{ slug: string }> };
const find = async (params: P["params"]) => { const { slug } = await params; return PUBLICATIONS.find((p) => p.slug === slug); };

export async function generateMetadata({ params }: P) {
  const a = await find(params);
  return a ? { title: a.title, description: a.dek } : {};
}

export default async function Article({ params }: P) {
  const a = await find(params);
  if (!a) notFound();
  return (
    <div className="site">
      <Header />
      <main>
        <section className="hero"><div className="hero-text"><h1>{a.title}</h1><div><p className="lead">{a.dek}</p><p>{a.category} · {a.date}</p></div></div></section>
        <Render s={{ type: "prose", blocks: a.body }} />
        <Render s={{ type: "articles", title: "More reading", limit: 3 }} />
      </main>
      <Footer tagline={["Detect.", "Evaluate.", "*Advance.*"]} cta="Get in touch" />
    </div>
  );
}
