import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { getService, SERVICES } from "@/data/services";

function readSource(relativePath: string): string {
  return readFileSync(join(process.cwd(), relativePath), "utf8");
}

describe("pricing — directory stays a navigator (no duplicated tables)", () => {
  it("links every service to its authoritative pricing anchor", () => {
    const page = readSource("app/(public)/pricing/page.tsx");
    // Links render from SERVICES via template hrefs — one pricing anchor
    // and one overview link per service.
    expect(page).toContain("SERVICES.map");
    expect(page).toContain("/services/${svc.slug}#pricing");
    expect(page).toContain("/services/${svc.slug}");
    expect(page).toContain("authoritative");
  });

  it("duplicates no package content or prices", () => {
    const page = readSource("app/(public)/pricing/page.tsx");
    expect(page).not.toContain("ServicePricing");
    for (const price of [
      "R199",
      "R399",
      "R1,500",
      "R8,500",
      "R16,500",
      "R32,000",
      "R3,500",
      "R7,500",
      "R1,900",
      "R4,500",
    ]) {
      expect(page).not.toContain(price);
    }
  });

  it("keeps canonical metadata and cross-links to FAQ", () => {
    const page = readSource("app/(public)/pricing/page.tsx");
    expect(page).toContain('path: "/pricing"');
    expect(page).toContain("pageMetadata");
    // Pricing copy lives in the metadata registry (SEO remediation).
    expect(page).toContain('STATIC_META["/pricing"]');
    expect(page).toContain('href="/faq"');
  });

  it("is reachable from the header and footer navigation", () => {
    expect(readSource("components/mogen/nav.tsx")).toContain('"/pricing"');
    expect(readSource("components/mogen/footer.tsx")).toContain('"/pricing"');
  });
});

describe("pricing — service pages remain the price authority", () => {
  it("renders pricing anchors backed by the service data", () => {
    const detail = readSource("components/mogen/service-detail.tsx");
    expect(detail).toContain('id={"pricing"}');
    expect(detail).toContain("ServicePricing");
    expect(detail).toContain("serviceCatalogue?.pricing");
  });

  it("keeps package prices and add-ons out of static service metadata", () => {
    for (const service of SERVICES) {
      expect(Object.hasOwn(service, "pricing")).toBe(false);
      expect(Object.hasOwn(service, "addons")).toBe(false);
    }
    const catalogue = readSource("lib/catalogue/server.ts");
    expect(catalogue).toContain("loadPublishedServiceCatalogue");
    expect(catalogue).toContain('"database"');
  });
});
