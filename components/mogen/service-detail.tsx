"use client";

import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import ArticleCard from "@/components/mogen/article-card";
import BlueprintGrid, { SectionLabel } from "@/components/mogen/blueprint-grid";
import ContactForm from "@/components/mogen/contact-form";
import ConversionBar from "@/components/mogen/conversation-bar";
import EnquiryModal, {
  type EnquiryContext,
} from "@/components/mogen/enquiry-modal";
import Footer from "@/components/mogen/footer";
import GrowthAudit from "@/components/mogen/growth-audit";
import MagneticButton from "@/components/mogen/magnet-button";
import Nav from "@/components/mogen/nav";
import ServiceFAQ from "@/components/mogen/service-faq";
import ServicePricing from "@/components/mogen/service-pricing";
import WebCatalogueFinder from "@/components/mogen/web-catalogue-finder";
import WebCataloguePricing from "@/components/mogen/web-catalogue-pricing";
import type { PublicWebPriceChoice } from "@/components/mogen/web-price-options";
import { getPackage } from "@/data/packages";
import type { Promotion } from "@/lib/catalogue/promotion-types";
import { getService, SERVICES } from "@/data/services";
import type { ArticleSummary } from "@/lib/articles/types";
import type { CatalogueWebPackage } from "@/lib/catalogue/location-offer";
import type { ServiceAddon, ServicePricing as ServicePricingItem } from "@/lib/catalogue/service-types";
import {
  type EnquiryAttribution,
  withAttribution,
} from "@/lib/enquiry/enquiry";
import { formatNumber } from "@/lib/utils";
import UnavailableService from "./unavailable-service";

interface Props {
  serviceSlug: string;
  numbering?: number;
  /**
   * Attribution carried from the service page URL (utm_* only).
   * Forwarded into enquiry CTAs via the shared Task 01 helper —
   * never rendered as copy.
   */
  attribution?: EnquiryAttribution;
  /**
   * Related published articles for this service, selected server-side via
   * the canonical loader (`getRelatedArticlesForService`). Empty when no
   * relevant articles exist — the section hides rather than rendering a
   * placeholder.
   */
  relatedArticles?: ArticleSummary[];
  /**
   * Authoritative featured promotion from `getFeaturedPromotion()`
   * (resolved server-side). Selects the ConversionBar journey only when
   * it matches this service — discovery CTAs target the page's own
   * conversion component either way; decision ("Claim") CTAs carry
   * promotion context to `/contact` via the claim components.
   */
  featuredPromotion?: Promotion | null;
  /**
   * Active promotions resolved server-side (already date-filtered).
   * The embedded questionnaire shows promotion pricing when one targets
   * the recommended package — eligibility is confirmed by Mogen on
   * enquiry.
   */
  activePromotions?: Promotion[];
  webPackages?: CatalogueWebPackage[] | null;
  webPrices?: PublicWebPriceChoice[];
  serviceCatalogue?: { pricing: ServicePricingItem[]; addons: ServiceAddon[] } | null;
}

export default function ServiceDetail({
  serviceSlug,
  numbering = 1,
  attribution,
  relatedArticles = [],
  featuredPromotion,
  activePromotions,
  webPackages,
  webPrices,
  serviceCatalogue,
}: Readonly<Props>) {
  const [enquiry, setEnquiry] = useState<{
    context: EnquiryContext;
    priceOptionId?: string;
  } | null>(null);
  const service = getService(serviceSlug);

  if (!service) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bone px-6 text-center">
        <h1 className="font-display text-4xl font-black text-ink">
          Service not found
        </h1>
        <p className="mt-4 text-ink/60">We couldn&apos;t find that service.</p>
        <MagneticButton as="a" href="/" variant="catalyst" className="mt-8">
          Back home
        </MagneticButton>
      </div>
    );
  }

  const Icon = service.icon;
  const related = SERVICES.filter((s) => s.slug !== service.slug);

  function openServiceEnquiry() {
    setEnquiry({ context: { type: "service", serviceSlug } });
  }

  function openPackageEnquiry(
    packageId?: string,
    priceOptionId?: string,
    promotion?: Promotion,
  ) {
    if (!packageId) {
      openServiceEnquiry();
      return;
    }

    setEnquiry({
      context: promotion
        ? { type: "promotion", promotion }
        : { type: "package", packageId },
      priceOptionId,
    });
  }

  let enquiryPackageId: string | undefined;

  switch (enquiry?.context.type) {
    case "promotion":
      enquiryPackageId = enquiry.context.promotion.relatedPackage;
      break;
    case "package":
      enquiryPackageId = enquiry.context.packageId;
      break;
    default:
      enquiryPackageId = undefined;
  }

  const enquiryPackageName =
    webPackages?.find(({ id }) => id === enquiryPackageId)?.name ??
    getPackage(enquiryPackageId)?.name;

  return (
    <div className="bg-bone">
      <Nav
        serviceSlug={serviceSlug}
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
              href="/"
              className="inline-flex items-center gap-2 small-caps text-muted-foreground hover:text-catalyst"
            >
              <ArrowLeft className="h-4 w-4" /> All services
            </Link>
            <div className="mt-8 flex items-center gap-3">
              <Icon
                className="h-8 w-8 text-catalyst"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <span className="small-caps text-muted-foreground">
                {service.name}
              </span>
            </div>
            <h1 className="mt-6 max-w-4xl font-display text-5xl font-black leading-[1.02] text-ink lg:text-7xl text-balance">
              {service.tagline}
            </h1>
            <p className="mt-6 max-w-2xl text-lg text-ink/70">
              {service.intro}
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <MagneticButton
                type="button"
                onClick={openServiceEnquiry}
                variant="catalyst"
              >
                Get a Quote
              </MagneticButton>
              <MagneticButton as="a" href="#pricing" variant="outline">
                View Pricing
              </MagneticButton>
            </div>
          </div>
        </section>

        {/* WHAT'S INCLUDED */}
        {service.deliverables && (
          <BlueprintGrid className="bg-bone py-20">
            <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Included`}
                title="What you get"
              />
              <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
                {service.deliverables.map((d) => (
                  <div key={d} className="flex items-center gap-3 bg-bone p-6">
                    <Check
                      className="h-5 w-5 shrink-0 text-catalyst"
                      aria-hidden="true"
                    />
                    <span className="text-ink/80">{d}</span>
                  </div>
                ))}
              </div>
            </div>
          </BlueprintGrid>
        )}

        {/* PROCESS */}
        {service.process && (
          <BlueprintGrid className="bg-secondary py-20">
            <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Process`}
                title="How we work"
              />
              <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
                {service.process.map((p) => (
                  <div key={p.position} className="bg-bone p-8">
                    <span className="font-display text-4xl font-black text-catalyst">
                      {p.position}
                    </span>
                    <h3 className="mt-4 font-display text-xl font-black text-ink">
                      {p.title}
                    </h3>
                    <p className="mt-2 text-sm text-ink/70">{p.description}</p>
                  </div>
                ))}
              </div>
            </div>
          </BlueprintGrid>
        )}

        {/* PRICING */}
        {(serviceSlug === "web-development" || serviceCatalogue !== undefined) && (
          <BlueprintGrid id={"pricing"} className="bg-bone py-20 lg:py-28">
            <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Investment`}
                title="Pricing"
              />
              <div className="mb-12 max-w-2xl">
                <h2 className="font-display text-4xl font-black leading-[1.05] text-ink lg:text-5xl text-balance">
                  {service.name} packages
                </h2>
                <p className="mt-4 text-lg text-ink/70">
                  {serviceSlug === "web-development"
                    ? "Choose a stage that suits your needs. Pricing and delivery are confirmed after reviewing your requirements."
                    : "Transparent rates, no lock-in surprises. Pick the tier that matches your stage — add-ons let you scale on demand."}
                </p>
              </div>
              {serviceSlug === "web-development" &&
              webPackages !== null &&
              webPackages !== undefined ? (
                <WebCataloguePricing
                  packages={webPackages}
                  prices={webPrices}
                  promotions={activePromotions}
                  onEnquire={openPackageEnquiry}
                  onGeneralEnquire={openServiceEnquiry}
                  recommendedPackageId="sprout"
                />
              ) : serviceSlug === "web-development" ? (
                <UnavailableService serviceType={serviceSlug} />
              ) : serviceCatalogue?.pricing.length ? (
                <ServicePricing pricing={serviceCatalogue.pricing} attribution={attribution} onEnquire={openPackageEnquiry} />
              ) : serviceSlug !== "web-development" ? (
                <UnavailableService serviceType={serviceSlug} />
              ) : null}
            </div>
          </BlueprintGrid>
        )}

        {/* ADD-ONS */}
        {serviceCatalogue?.addons &&
          serviceCatalogue.addons.length > 0 &&
          (serviceSlug !== "web-development" || webPackages === null) && (
            <BlueprintGrid className="bg-secondary py-20">
              <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
                <SectionLabel
                  index={`// ${formatNumber(numbering++)} — Optional`}
                  title="Add-ons"
                />
                <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
                  {serviceCatalogue.addons.map((a) => (
                    <div key={a.name} className="bg-bone p-6">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-lg font-black text-ink">
                          {a.name}
                        </h3>
                        <span className="small-caps text-catalyst">
                          {a.price}
                        </span>
                      </div>
                      <p className="mt-2 text-sm text-ink/60">
                        {a.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </BlueprintGrid>
          )}

        {/* GROWTH AUDIT — SEO service only, immediately after Add-Ons.
            Phase 3 relocation: the audit experience moved here from the
            homepage. Scan, report, package selection, lead capture and
            email delivery are unchanged. */}
        {serviceSlug === "seo" && <GrowthAudit numbering={numbering++} seoPackages={serviceCatalogue?.pricing} />}

        {/* WEBSITE QUESTIONNAIRE — Web Development service only,
            immediately after Add-Ons (mirroring the audit above). The
            questionnaire lives here as well as on the homepage, so Web
            Development discovery CTAs always have an `#assessment`
            target no matter which service is currently promoted. */}
        {serviceSlug === "web-development" &&
          webPackages !== null &&
          webPackages !== undefined && (
            <WebCatalogueFinder
              packages={webPackages}
              prices={webPrices}
              attribution={attribution}
            />
          )}

        {/* RELATED ARTICLES — published articles for this service, hidden when none */}
        {relatedArticles.length > 0 && (
          <BlueprintGrid className="bg-secondary py-20">
            <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
              <SectionLabel
                index={`// ${formatNumber(numbering++)} — Reading`}
                title="Related articles"
              />
              <div className="mb-10 max-w-2xl">
                <h2 className="font-display text-4xl font-black leading-[1.05] text-ink lg:text-5xl text-balance">
                  Go deeper on
                  <br />
                  <span className="text-catalyst">
                    {service.name.toLowerCase()}.
                  </span>
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-3">
                {relatedArticles.map((article) => (
                  <ArticleCard key={article.slug} article={article} />
                ))}
              </div>
            </div>
          </BlueprintGrid>
        )}

        {/* FAQ */}
        {service.faq &&
          (serviceSlug !== "web-development" || webPackages === null) && (
            <BlueprintGrid id={"faq"} className="bg-bone py-20 lg:py-28">
              <div className="mx-auto max-w-225 px-6 lg:px-10">
                <SectionLabel
                  index={`// ${formatNumber(numbering++)} — Questions`}
                  title="FAQ"
                />
                <h2 className="mb-10 font-display text-4xl font-black leading-[1.05] text-ink lg:text-5xl text-balance">
                  Frequently asked questions
                </h2>
                <ServiceFAQ faq={service.faq} />
                <Link
                  href="/faq"
                  className="small-caps mt-8 inline-flex text-ink hover:text-catalyst"
                >
                  View all frequently asked questions →
                </Link>
              </div>
            </BlueprintGrid>
          )}

        {/* QUOTE FORM */}
        <BlueprintGrid
          id={"quote"}
          className="bg-catalyst py-20 text-bone lg:py-28"
        >
          <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
            <div className="grid grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
              <div>
                <span className="small-caps text-ink">
                  {`// ${formatNumber(numbering++)} — Start`}
                </span>
                <h2 className="mt-6 font-display text-4xl font-black leading-[1.05] lg:text-6xl text-balance">
                  {`Let's ${service.action} your`}
                  <br />
                  <span className="text-ink">
                    {service.name.toLowerCase()}.
                  </span>
                </h2>
                <p className="mt-6 max-w-md text-lg text-bone">
                  Send us your details and we&apos;ll prepare a tailored
                  proposal within 24 hours — no obligation.
                </p>
              </div>
              <div className="border border-ink/10 bg-bone p-8">
                <ContactForm
                  initialService={service.name}
                  initialAttribution={attribution}
                />
              </div>
            </div>
          </div>
        </BlueprintGrid>

        {/* RELATED */}
        <BlueprintGrid className="bg-bone py-20">
          <div className="mx-auto max-w-[1600px] px-6 lg:px-10">
            <SectionLabel
              index={`// ${formatNumber(numbering++)} — More`}
              title="Other services"
            />
            <div className="grid grid-cols-1 gap-px bg-ink/10 sm:grid-cols-2 lg:grid-cols-4">
              {related.map((s) => {
                const RIcon = s.icon;
                return (
                  <Link
                    key={s.slug}
                    href={withAttribution(`/services/${s.slug}`, attribution)}
                    className="group bg-bone p-6 transition-colors hover:bg-ink hover:text-bone"
                  >
                    <RIcon
                      className="h-7 w-7 text-catalyst"
                      strokeWidth={1.5}
                      aria-hidden="true"
                    />
                    <h3 className="mt-4 font-display text-lg font-black">
                      {s.name}
                    </h3>
                    <div className="mt-3 flex items-center gap-2 text-sm">
                      <span className="small-caps">View service</span>
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </BlueprintGrid>
      </main>
      <Footer
        serviceSlug={serviceSlug}
        attribution={attribution}
        featuredPromotion={featuredPromotion}
      />
      <ConversionBar
        serviceSlug={serviceSlug}
        attribution={attribution}
        featuredPromotion={featuredPromotion}
      />
      {enquiry && (
        <EnquiryModal
          open
          onClose={() =>
            setEnquiry((current) => (current === enquiry ? null : current))
          }
          context={enquiry.context}
          packageName={enquiryPackageName}
          initialPriceOptionId={enquiry.priceOptionId}
          prices={webPrices ?? []}
          attribution={attribution}
        />
      )}
    </div>
  );
}
