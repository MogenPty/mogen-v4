import { ArrowLeft, Check } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { scheduleNotFound } from "@/lib/redirects/not-found";
import BlueprintGrid, { SectionLabel } from "@/components/mogen/blueprint-grid";
import ConversionBar from "@/components/mogen/conversation-bar";
import Footer from "@/components/mogen/footer";
import MagneticButton from "@/components/mogen/magnet-button";
import Nav from "@/components/mogen/nav";
import { PromotionStatusBadge } from "@/components/mogen/promotion-status-badge";
import PromotionCarousel from "@/components/mogen/promotion-carousel";
import PromotionEnquiryCta from "@/components/mogen/promotion-enquiry-cta";
import ServiceFAQ from "@/components/mogen/service-faq";
import {
  getEffectiveStatus,
  needsCadenceSuffix,
} from "@/lib/catalogue/promotion-format";
import type { Promotion } from "@/lib/catalogue/promotion-types";
import { siteConfig } from "@/data/site";
import { loadFeaturedPromotion, loadPromotionBySlug } from "@/lib/catalogue/promotions-server";
import { formatPromotionInstant } from "@/lib/catalogue/promotion-display";
import {
  buildEnquiryHref,
  parseEnquiryAttribution,
  withAttribution,
} from "@/lib/enquiry/enquiry";
import { formatNumber } from "@/lib/utils";

// Database promotions can be created after deployment, and attribution comes
// from request-specific search parameters. Render each slug at request time.
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams?: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const promo = await loadPromotionBySlug(slug);
  if (!promo) return { title: "Promotion not found" };
  const canonical = `${siteConfig.url}/promotions/${promo.slug}`;
  return {
    title: promo.name,
    description: promo.shortDescription,
    alternates: { canonical },
    openGraph: {
      type: "website",
      url: canonical,
      siteName: siteConfig.name,
      title: promo.name,
      description: promo.shortDescription,
      images: [
        {
          url: siteConfig.ogImage,
          width: siteConfig.ogImageWidth,
          height: siteConfig.ogImageHeight,
          alt: siteConfig.ogImageAlt,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: promo.name,
      description: promo.shortDescription,
      images: [siteConfig.ogImage],
    },
  };
}

function formatDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  return `${d} ${months[m - 1]} ${y}`;
}

function formatPromotionBoundary(promo: Promotion, boundary: "start" | "end"): string | undefined {
  const instant = boundary === "start" ? promo.startsAt : promo.endsAt;
  if (instant) return formatPromotionInstant(instant);
  const date = boundary === "start" ? promo.startDate : promo.endDate;
  return date ? formatDate(date) : undefined;
}

function PromotionJsonLd({ promo }: Readonly<{ promo: Promotion }>) {
  const organizationId = `${siteConfig.url}/#organization`;
  const websiteId = `${siteConfig.url}/#website`;
  const pageUrl = `${siteConfig.url}/promotions/${promo.slug}`;
  // WebPage + BreadcrumbList only — no Offer/rating/price schema. Display
  // prices carry cadence notes (e.g. "R299/month") that do not map cleanly
  // to schema.org numeric prices, so no fabricated Offer is emitted.
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${pageUrl}#webpage`,
        url: pageUrl,
        name: `${promo.name} | ${siteConfig.name}`,
        description: promo.shortDescription,
        isPartOf: { "@id": websiteId },
        about: { "@id": organizationId },
        publisher: { "@id": organizationId },
        inLanguage: siteConfig.lang,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          {
            "@type": "ListItem",
            position: 1,
            name: "Home",
            item: `${siteConfig.url}/`,
          },
          {
            "@type": "ListItem",
            position: 2,
            name: "Promotions",
            item: `${siteConfig.url}/promotions`,
          },
          {
            "@type": "ListItem",
            position: 3,
            name: promo.name,
            item: pageUrl,
          },
        ],
      },
    ],
  };
  return (
    <script
      type="application/ld+json"
      // biome-ignore lint/security/noDangerouslySetInnerHtml: No workaround for JSON-LD injection
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph) }}
    />
  );
}

function StatusBanner({ promo }: Readonly<{ promo: Promotion }>) {
  const status = getEffectiveStatus(promo);
  const startLabel = formatPromotionBoundary(promo, "start");
  const endLabel = formatPromotionBoundary(promo, "end");
  if (status === "expired") {
    return (
      <div className="border-y-2 border-catalyst bg-ink px-6 py-4 text-center">
        <p className="small-caps text-bone">
          Promotion ended
          {endLabel && ` — ran through ${endLabel}`}
        </p>
        <p className="mt-1 text-sm text-bone/60">
          Details below remain for reference. This offer is no longer available.
        </p>
      </div>
    );
  }
  if (status === "scheduled") {
    return (
      <div className="border-y border-ink/15 bg-secondary px-6 py-4 text-center">
        <p className="small-caps text-ink">
          Coming soon
          {startLabel && ` — starts ${startLabel}`}
        </p>
        {promo.maximumCustomers && (
          <p className="mt-1 text-sm text-ink/60">
            Available to the first {promo.maximumCustomers} eligible customers.
          </p>
        )}
      </div>
    );
  }
  return null;
}

function PricingSection({
  promo,
  numbering = 1,
}: Readonly<{ promo: Promotion; numbering?: number }>) {
  const groups = promo.pricing.reduce<Array<{ id: string; title: string; lines: Promotion["pricing"] }>>((result, line) => {
    const id = line.priceOptionId ?? line.label;
    const existing = result.find(group => group.id === id);
    if (existing) {
      existing.lines.push(line);
      if (existing.title === "Setup fee" && line.appliesTo !== "setup") existing.title = line.label;
    } else {
      result.push({ id, title: line.label, lines: [line] });
    }
    return result;
  }, []);
  return (
    <BlueprintGrid className="bg-bone py-20">
      <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
        <SectionLabel
          index={`// ${formatNumber(numbering)} — Offer`}
          title="Pricing"
        />
        <div className="grid grid-cols-1 gap-px bg-ink/10 md:grid-cols-3">
          {groups.map((group) => (
            <div key={group.id} className="bg-bone p-8">
              <h3 className="small-caps text-ink/50">{group.title}</h3>
              <div className="mt-5 space-y-6">
                {group.lines.sort((left, right) => Number(left.appliesTo === "setup") - Number(right.appliesTo === "setup")).map((p) => (
                  <div key={`${p.label}-${p.appliesTo ?? "price"}`}>
                    {group.lines.length > 1 && <p className="mb-2 text-xs font-bold uppercase tracking-widest text-ink/45">{p.label}</p>}
                    <div className="flex flex-wrap items-baseline gap-x-3">
                      {p.promotional ? (
                        <>
                          <span className="font-display text-4xl font-black text-catalyst">{p.promotional}</span>
                          <span className="text-xl text-ink/40 line-through">{p.regular}</span>
                        </>
                      ) : (
                        <span className="font-display text-4xl font-black text-ink">{p.regular}</span>
                      )}
                      {needsCadenceSuffix(p.promotional ?? p.regular, p.cadence) && (
                        <span className="text-sm font-semibold text-ink/50">{p.cadence}</span>
                      )}
                    </div>
                    {p.note && <p className="mt-3 text-sm text-ink/60">{p.note}</p>}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        {promo.savingsCallout && (
          <p className="mt-8 border-l-4 border-catalyst bg-secondary px-6 py-4 text-base text-ink/80">
            {promo.savingsCallout}
          </p>
        )}
        {promo.billingNote && (
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-ink/60">
            {promo.billingNote}
          </p>
        )}
      </div>
    </BlueprintGrid>
  );
}

export default async function PromotionDetailPage({
  params,
  searchParams,
}: Readonly<Props>) {
  const { slug } = await params;
  const promo = await loadPromotionBySlug(slug);
  if (!promo) {
    await scheduleNotFound(`/promotions/${slug}`);
    notFound();
  }
  // Carry allowlisted attribution (utm_*) from the promotion URL into
  // the enquiry CTAs — explicit promotion context always wins.
  const attribution = parseEnquiryAttribution((await searchParams) ?? {});

  let numbering = 1;
  const status = getEffectiveStatus(promo);
  const startLabel = formatPromotionBoundary(promo, "start");
  const endLabel = formatPromotionBoundary(promo, "end");
  // The promotions routes behave like the homepage: the valid featured
  // promotion (not necessarily this page's promotion) selects the
  // ConversionBar journey.
  const featuredPromotion = await loadFeaturedPromotion();

  return (
    <div className="bg-bone">
      <PromotionJsonLd promo={promo} />
      <Nav
        defaultServiceSlug="web-development"
        attribution={attribution}
        featuredPromotion={featuredPromotion}
      />
      <main>
        {/* HERO */}
        <section className="relative overflow-hidden bg-bone pt-32 pb-16 lg:pt-40">
          <div
            className="pointer-events-none absolute inset-0 z-0 blueprint-grid opacity-50"
            aria-hidden="true"
          />
          <div className="relative z-10 mx-auto max-w-[1600px] px-6 lg:px-10">
            <Link
              href={withAttribution("/promotions", attribution)}
              className="inline-flex items-center gap-2 small-caps text-muted-foreground hover:text-catalyst"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              All promotions
            </Link>
            <div className="mt-8">
              <PromotionStatusBadge
                status={status}
                isFeatured={promo.isFeatured}
              />
            </div>
            <h1 className="mt-6 max-w-4xl font-display text-5xl font-black leading-[1.02] text-ink lg:text-7xl text-balance">
              {promo.name}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-ink/70">
              {promo.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-ink/50">
              {startLabel && (
                <span>Starts {startLabel}</span>
              )}
              {endLabel && <span>Ends {endLabel}</span>}
              {promo.maximumCustomers && (
                <span>First {promo.maximumCustomers} eligible customers</span>
              )}
            </div>
            <div className="mt-10 flex flex-wrap gap-4">
              {status !== "active" ? (
                <MagneticButton
                  as="a"
                  href={buildEnquiryHref({ attribution })}
                  data-enquiry=""
                  variant="catalyst"
                >
                  Contact Mogen
                </MagneticButton>
              ) : (
                <PromotionEnquiryCta
                  promotion={promo}
                  attribution={attribution}
                />
              )}
              {promo.relatedService && (
                <MagneticButton
                  as="a"
                  href={withAttribution(
                    `/services/${promo.relatedService}`,
                    attribution,
                  )}
                  variant="outline"
                >
                  View service
                </MagneticButton>
              )}
            </div>
          </div>
        </section>

        <StatusBanner promo={promo} />

        {/* PRICING / OFFER */}
        <PricingSection numbering={numbering++} promo={promo} />

        {/* PROMOTIONAL IMAGE CAROUSEL — only when images exist */}
        {promo.images.length > 0 && (
          <BlueprintGrid className="bg-secondary py-20">
            <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Gallery`}
                title="Campaign images"
              />
              <PromotionCarousel
                images={promo.images}
                label={promo.name}
                className="max-w-4xl"
              />
            </div>
          </BlueprintGrid>
        )}

        {/* WHAT'S INCLUDED */}
        {promo.included && promo.included.length > 0 && (
          <BlueprintGrid className="bg-bone py-20">
            <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Included`}
                title="What's included"
              />
              <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2">
                {promo.included.map((item) => (
                  <div
                    key={item}
                    className="flex items-center gap-3 bg-bone p-6"
                  >
                    <Check
                      className="h-5 w-5 shrink-0 text-catalyst"
                      aria-hidden="true"
                    />
                    <span className="text-ink/80">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </BlueprintGrid>
        )}

        {/* HOW IT WORKS */}
        {promo.howItWorks && promo.howItWorks.length > 0 && (
          <BlueprintGrid className="bg-secondary py-20">
            <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Process`}
                title="How it works"
              />
              <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-5">
                {promo.howItWorks.map((step, i) => (
                  <div key={step.title} className="bg-bone p-6">
                    <span className="font-display text-4xl font-black text-catalyst">
                      {formatNumber(i + 1)}
                    </span>
                    <h3 className="mt-4 font-display text-lg font-black text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink/70">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </BlueprintGrid>
        )}

        {/* TERMS / ELIGIBILITY */}
        <BlueprintGrid className="bg-bone py-20">
          <div className="mx-auto grid max-w-[1600px] grid-cols-1 gap-12 px-6 lg:grid-cols-2 lg:px-10">
            <div>
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Eligibility`}
                title="Eligibility"
              />
              <ul className="space-y-3 text-ink/80">
                {promo.eligibility.map((e) => (
                  <li key={e} className="flex gap-2">
                    <span
                      className="mt-2 h-1 w-1 shrink-0 bg-catalyst"
                      aria-hidden="true"
                    />
                    {e}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Terms`}
                title="Terms"
              />
              <ul className="space-y-3 text-sm text-ink/70">
                {promo.terms.map((t) => (
                  <li key={t} className="flex gap-2">
                    <span
                      className="mt-2 h-1 w-1 shrink-0 bg-ink/30"
                      aria-hidden="true"
                    />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </BlueprintGrid>

        {/* FAQ */}
        {promo.faqs && promo.faqs.length > 0 && (
          <BlueprintGrid className="bg-bone pb-20 lg:pb-28">
            <div className="mx-auto max-w-225 px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Questions`}
                title="FAQ"
              />
              <h2 className="mb-10 font-display text-4xl font-black leading-[1.05] text-ink lg:text-5xl text-balance">
                Frequently asked questions
              </h2>
              <ServiceFAQ
                faq={promo.faqs.map((f) => ({
                  question: f.q,
                  answer: f.a,
                }))}
              />
            </div>
          </BlueprintGrid>
        )}

        {/* CTA */}
        <BlueprintGrid id={"claim"} className="bg-ink py-20 text-bone lg:py-28">
          <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
              <div>
                <span className="small-caps text-catalyst">
                  {`// ${formatNumber(numbering++)} — Start`}
                </span>
                <h2 className="mt-6 font-display text-4xl font-black leading-[1.05] lg:text-6xl text-balance">
                  {getPromoStatusComponent(promo)}
                </h2>
                <p className="mt-6 max-w-md text-lg text-bone/70">
                  {status === "expired"
                    ? "This promotion is no longer available, but we can still help — send us your details and we will suggest the closest current option."
                    : status === "scheduled"
                      ? "This promotion is not open yet. Contact Mogen about currently available options."
                      : "Send us your details and we will confirm eligibility and next steps within one business day — no obligation."}
                </p>
              </div>
              <div className="flex flex-col justify-center gap-4">
                {status === "expired" ? (
                  <MagneticButton
                    as="a"
                    href={buildEnquiryHref({ attribution })}
                    data-enquiry=""
                    variant="catalyst"
                    className="w-fit"
                  >
                    Contact Mogen
                  </MagneticButton>
                ) : (
                  <PromotionEnquiryCta
                    promotion={promo}
                    attribution={attribution}
                    className="w-fit"
                  />
                )}
                <Link
                  href={withAttribution("/promotions", attribution)}
                  className="small-caps text-bone/60 hover:text-bone"
                >
                  ← Back to all promotions
                </Link>
              </div>
            </div>
          </div>
        </BlueprintGrid>
      </main>
      <Footer
        defaultServiceSlug="web-development"
        attribution={attribution}
        featuredPromotion={featuredPromotion}
      />
      <ConversionBar
        defaultServiceSlug="web-development"
        attribution={attribution}
        featuredPromotion={featuredPromotion}
      />
    </div>
  );

  function getPromoStatusComponent(
    promo: Promotion,
  ): import("react").ReactNode {
    if (status === "expired")
      return (
        <>
          This offer has <span className="text-catalyst">ended.</span>
        </>
      );

    if (status === "scheduled")
      return (
        <>
          Starts{" "}
          <span className="text-catalyst">
            {startLabel}.
          </span>
        </>
      );

    return (
      <>
        Claim <span className="text-catalyst">{promo.name}.</span>
      </>
    );
  }
}
