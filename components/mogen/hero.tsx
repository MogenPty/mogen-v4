"use client";

import { getService } from "@/data/services";
import type { Promotion } from "@/data/promotions";
import type { EnquiryAttribution } from "@/lib/enquiry/enquiry";
import { useConversionCta } from "@/lib/conversion/use-conversion-cta";
import { DEFAULT_HERO_SERVICE_SLUG, heroMicrocopy } from "@/lib/hero";
import Image from "next/image";
import MagneticButton from "./magnet-button";

interface HeroProps {
  /**
   * Effective service for this render (resolved server-side from the
   * featured promotion via `resolveHeroServiceSlug()`). Defaults to Web
   * Development — the site-wide default.
   */
  serviceSlug?: string;
  /** UTM attribution forwarded into enquiry destinations. */
  attribution?: EnquiryAttribution;
  /**
   * Authoritative featured promotion. Passed through to the shared
   * conversion hook so the hero CTA always matches the header, bar and
   * footer on the same page.
   */
  featuredPromotion?: Promotion | null;
}

export default function Hero({
  serviceSlug = DEFAULT_HERO_SERVICE_SLUG,
  attribution,
  featuredPromotion,
}: Readonly<HeroProps>) {
  const service = getService(serviceSlug) ?? getService(DEFAULT_HERO_SERVICE_SLUG)!;
  // Primary CTA resolves identically to the ConversionBar on this page.
  const cta = useConversionCta({
    defaultServiceSlug: service.slug,
    attribution,
    featuredPromotion,
  });

  return (
    <section
      id={"top"}
      className="relative min-h-screen w-full overflow-hidden bg-bone pt-24"
    >
      <div className="absolute inset-y-0 right-0 w-full lg:w-[58%]" aria-hidden="true">
        <Image
          src="/images/mogen/homepage-developer-team.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 58vw, 100vw"
          className="object-cover object-[68%_center] opacity-65 lg:opacity-100"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, hsl(var(--bone)) 0%, hsl(var(--bone) / 0.78) 17%, transparent 36%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto grid min-h-[calc(100svh-6rem)] max-w-[1600px] items-center gap-10 px-6 py-12 sm:py-16 lg:grid-cols-[0.95fr_1.05fr] lg:gap-12 lg:px-12 lg:py-16">
        <div className="relative z-10 w-full min-w-0">
          <div className="mb-6 flex min-w-0 flex-wrap items-center gap-3">
            <span className="h-2 w-2 animate-pulse bg-catalyst" aria-hidden="true" />
            <span className="small-caps text-muted-foreground">Websites for South African businesses</span>
          </div>

          <h1 className="font-display text-[clamp(2.5rem,9vw,5rem)] leading-[0.95] font-black tracking-tight text-ink [text-shadow:0_1px_1px_rgb(0_0_0_/_0.28)] dark:[text-shadow:0_1px_1px_rgb(255_255_255_/_0.3)] lg:text-[clamp(3.25rem,4.9vw,5.25rem)]">
            Professional {service.name}
            <br />
            <span className="text-catalyst [text-shadow:0_1px_1px_rgb(0_0_0_/_0.28)] dark:[text-shadow:0_0_12px_rgb(255_255_255_/_0.7),0_0_2px_rgb(255_255_255_/_0.9)]">
              for South African Businesses.
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink/80">
            We build practical, mobile-friendly websites that help customers understand what you offer and how to contact you.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <MagneticButton
              as="a"
              href={cta.href}
              data-enquiry-service={cta.effectiveServiceSlug}
              variant="catalyst"
              aria-label={cta.ariaLabel}
            >
              {cta.label}
            </MagneticButton>
            <a
              href="/services/web-development#assessment"
              className="inline-flex min-h-12 items-center justify-center border border-ink/20 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:border-catalyst hover:text-catalyst"
            >
              Get a website recommendation
            </a>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-ink/70">
            {heroMicrocopy(service.slug)}
          </p>
          <p className="mt-6 small-caps text-muted-foreground">Maboloka · Soshanguve · Centurion · Across South Africa</p>
        </div>

        <div className="hidden lg:block" aria-hidden="true" />
      </div>

      <p className="absolute bottom-16 right-6 z-10 hidden small-caps text-ink/55 lg:block lg:right-10">Illustrative image</p>

      <div className="relative z-10 flex justify-center pb-8">
        <a
          href={featuredPromotion ? "#promotion" : "#what-mogen-does"}
          className="small-caps text-muted-foreground hover:text-catalyst transition-colors"
          aria-label="Scroll to featured offer"
        >
          See what you can get ↓
        </a>
      </div>
    </section>
  );
}
