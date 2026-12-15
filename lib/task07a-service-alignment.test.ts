import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getService, SERVICES } from "@/data/services";
import { CONTACT_SERVICES } from "@/lib/contact/contact-service";
import { buildEnquiryHref } from "@/lib/enquiry/enquiry";

function readSource(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

/**
 * Task 7A — Service & Pricing Alignment.
 *
 * Guards the aligned catalogue: four current services in canonical order,
 * Web Development pricing consumed from the published database catalogue,
 * enquiry routing unchanged, and no static website price fallback.
 */
describe("task 7A — current service catalogue", () => {
  it("exposes exactly the four current services in canonical order", () => {
    expect(SERVICES.map((s) => s.slug)).toEqual([
      "web-development",
      "seo",
      "digital-marketing",
      "business-documentation",
    ]);
    expect(SERVICES.map((s) => s.name)).toEqual([
      "Web Development",
      "SEO",
      "Digital Marketing",
      "Business Documentation",
    ]);
  });

  it("contains no obsolete public service slugs or names", () => {
    const slugs = SERVICES.map((s) => s.slug).join(" ");
    const names = SERVICES.map((s) => s.name).join(" ");
    for (const obsolete of [
      "mobile",
      "brand-identity",
      "logo-design",
      "seo-services",
    ]) {
      expect(slugs).not.toContain(obsolete);
    }
    for (const obsolete of [
      "Mobile Development",
      "Mobile App Development",
      "Brand Identity",
      "Logo Design",
      "SEO Services",
    ]) {
      expect(names).not.toContain(obsolete);
    }
  });

  it("resolves each service page slug to the correct service data", () => {
    for (const [slug, name] of [
      ["web-development", "Web Development"],
      ["seo", "SEO"],
      ["digital-marketing", "Digital Marketing"],
      ["business-documentation", "Business Documentation"],
    ] as const) {
      expect(getService(slug)?.name).toBe(name);
    }
    expect(getService("mobile-development")).toBeUndefined();
  });
});

describe("task 7A — web development packages", () => {
  it("does not retain a static website price fallback", () => {
    const service = getService("web-development");
    expect(service).toBeDefined();
    expect(Object.hasOwn(service!, "pricing")).toBe(false);
    const detail = readSource("components/mogen/service-detail.tsx");
    expect(detail).toContain("WebCataloguePricing packages={webPackages}");
    expect(detail).toContain("Website package pricing is temporarily unavailable");
  });
});

describe("task 7A — obsolete generic pricing removed", () => {
  it("deletes the dead Ignite/Grow/Dominate generic pricing source", () => {
    expect(
      existsSync(join(process.cwd(), "components/mogen/pricing.tsx")),
    ).toBe(false);
  });

  it("keeps no Ignite/Grow/Dominate bundle references in app or components", () => {
    for (const file of [
      "app/(public)/page.tsx",
      "app/(public)/pricing/page.tsx",
      "app/(public)/services/page.tsx",
      "components/mogen/services.tsx",
      "components/mogen/service-detail.tsx",
      "components/mogen/service-pricing.tsx",
    ]) {
      const source = readSource(file);
      expect(source).not.toContain("Start Ignite");
      expect(source).not.toContain("Scale to Grow");
      expect(source).not.toContain("Dominate Gauteng");
    }
  });
});

describe("task 7A — service consumers stay consistent", () => {
  it("derives contact options from the canonical list in canonical order", () => {
    expect([...CONTACT_SERVICES]).toEqual([
      "Web Development",
      "SEO",
      "Digital Marketing",
      "Business Documentation",
      "Other",
    ]);
  });

  it("lists nav and footer services in canonical order", () => {
    for (const file of [
      "components/mogen/nav.tsx",
      "components/mogen/footer.tsx",
    ]) {
      const source = readSource(file);
      // Exact hrefs (closing quote): the Growth Audit link targets
      // `/services/seo#audit` and must not count as the SEO service link.
      const order = [
        source.indexOf('"/services/web-development"'),
        source.indexOf('"/services/seo"'),
        source.indexOf('"/services/digital-marketing"'),
        source.indexOf('"/services/business-documentation"'),
      ];
      expect(order.every((i) => i >= 0)).toBe(true);
      expect([...order].sort((a, b) => a - b)).toEqual(order);
    }
  });

  it("routes service CTAs through the Task 02 enquiry mechanism", () => {
    for (const slug of [
      "web-development",
      "seo",
      "digital-marketing",
      "business-documentation",
    ]) {
      const params = new URLSearchParams(
        buildEnquiryHref({ service: slug }).split("?")[1],
      );
      expect(params.get("service")).toBe(slug);
    }
  });

  it("keeps the Sprout promotion CTA promotion-only, resolving centrally", () => {
    const href = buildEnquiryHref({
      promotion: "mogen-sprout-first-100",
    });
    const params = new URLSearchParams(href.split("?")[1]);
    expect(params.get("promotion")).toBe("mogen-sprout-first-100");
    expect(params.has("service")).toBe(false);
  });
});

describe("task 7A — promotion/service separation", () => {
  it("does not expose retired static campaigns as public fallbacks", () => {
    const promotion = readSource("components/mogen/promotion.tsx");
    expect(promotion).toContain("const promo = promotionProp");
    expect(promotion).not.toContain("getFeaturedPromotion()");
  });
});
