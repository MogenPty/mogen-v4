import { ArrowRight, Compass, FileCheck2, Hammer } from "lucide-react";
import Link from "next/link";
import type { ArticleSummary } from "@/lib/articles/types";
import BlueprintGrid, { SectionLabel } from "./blueprint-grid";
import ArticleCard from "./article-card";
import MagneticButton from "./magnet-button";

const STEPS = [
  { number: "01", title: "Understand your needs", detail: "We learn about your business, customers and what the website should help them do.", icon: Compass },
  { number: "02", title: "Agree on the right scope", detail: "We recommend a suitable starting point and make the inclusions and price clear.", icon: FileCheck2 },
  { number: "03", title: "Build and review", detail: "We create the site, give you a chance to review it, then prepare it for launch.", icon: Hammer },
];

export function HomepageProcess({ numbering = 5 }: Readonly<{ numbering?: number }>) {
  return (
    <BlueprintGrid className="bg-secondary py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
        <SectionLabel index={`// ${String(numbering).padStart(2, "0")} — How it works`} title="A clear process" />
        <div className="mt-10 grid gap-px bg-ink/10 md:grid-cols-3">
          {STEPS.map(({ number, title, detail, icon: Icon }) => (
            <article key={number} className="bg-bone p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <Icon className="h-7 w-7 text-catalyst" strokeWidth={1.7} aria-hidden="true" />
                <span className="font-display text-3xl font-black text-ink/20">{number}</span>
              </div>
              <h3 className="mt-6 font-display text-xl font-black text-ink">{title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-ink/70">{detail}</p>
            </article>
          ))}
        </div>
        <Link href="/process" className="mt-7 inline-flex items-center gap-2 small-caps text-catalyst hover:text-ink">
          See the full process <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </BlueprintGrid>
  );
}

export function HomepageJournal({ articles, numbering = 8 }: Readonly<{ articles: ArticleSummary[]; numbering?: number }>) {
  return (
    <BlueprintGrid id="articles" className="bg-bone py-20 lg:py-28">
      <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
        <SectionLabel index={`// ${String(numbering).padStart(2, "0")} — Useful reads`} title="From the journal" />
        <p className="mt-7 max-w-2xl text-lg text-ink/70">Straightforward advice for making your website and digital presence more useful to your customers.</p>
        {articles.length > 0 ? (
          <div className="mt-9 grid gap-px bg-ink/10 md:grid-cols-2 lg:grid-cols-3">
            {articles.map((article) => <ArticleCard key={article.slug} article={article} />)}
          </div>
        ) : (
          <p className="mt-8 text-ink/70">New practical articles are on the way.</p>
        )}
        <div className="mt-8">
          <MagneticButton as="a" href="/articles" variant="outline">Browse all articles <ArrowRight className="h-4 w-4" /></MagneticButton>
        </div>
      </div>
    </BlueprintGrid>
  );
}

export function HomepageClosingCta() {
  return (
    <section className="bg-ink px-6 py-16 text-bone sm:py-20 lg:px-10" aria-labelledby="homepage-next-step">
      <div className="mx-auto flex max-w-[1400px] flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
        <div className="max-w-3xl">
          <p className="small-caps text-bone/65">Ready when you are</p>
          <h2 id="homepage-next-step" className="mt-3 font-display text-3xl font-black leading-tight sm:text-4xl lg:text-5xl">Not sure which website option fits?</h2>
          <p className="mt-4 max-w-2xl text-bone/75">Answer a few questions and we’ll suggest a starting point. You can review the recommendation before deciding what to do next.</p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          <MagneticButton as="a" href="/services/web-development#assessment" variant="catalyst">Get a website recommendation <ArrowRight className="h-4 w-4" /></MagneticButton>
          <MagneticButton as="a" href="/contact" data-enquiry="" variant="outline" className="border-bone/40 text-bone hover:bg-bone hover:text-ink">Contact Mogen</MagneticButton>
        </div>
      </div>
    </section>
  );
}
