import { describe, expect, it } from "vitest";
import { parseServiceCatalogueForm } from "@/lib/admin/service-catalogue-editor";
import { readFileSync } from "node:fs";
import { join } from "node:path";

function form(overrides: Record<string, string> = {}) {
  const data = new FormData();
  data.set("serviceSlug", "seo");
  data.set("status", "published");
  data.set("pricing", JSON.stringify([{
    name: "Starter", packageId: "starter", price: "R499/month", cadence: "monthly",
    features: ["Technical audit", "Monthly report"],
  }]));
  data.set("addons", JSON.stringify([{ name: "Extra page", price: "R100", description: "Additional content page" }]));
  for (const [key, value] of Object.entries(overrides)) data.set(key, value);
  return data;
}

describe("admin service catalogue form", () => {
  it("parses service scope, publication state, package pricing and add-ons together", () => {
    expect(parseServiceCatalogueForm(form())).toEqual({
      serviceSlug: "seo", status: "published",
      pricing: [{
        name: "Starter", packageId: "starter", price: "R499/month", cadence: "monthly",
        features: ["Technical audit", "Monthly report"],
      }],
      addons: [{ name: "Extra page", price: "R100", description: "Additional content page" }],
    });
  });

  it.each(["seo", "digital-marketing", "business-documentation"])(
    "accepts the managed catalogue for %s", (serviceSlug) => {
      expect(parseServiceCatalogueForm(form({ serviceSlug })).serviceSlug).toBe(serviceSlug);
    },
  );

  it("rejects malformed JSON, duplicate package IDs, missing prices, and unknown services", () => {
    expect(() => parseServiceCatalogueForm(form({ pricing: "{" }))).toThrow(/valid JSON/i);
    expect(() => parseServiceCatalogueForm(form({ pricing: JSON.stringify([
      { name: "A", packageId: "same", price: "R1", cadence: "once", features: [] },
      { name: "B", packageId: "same", price: "R2", cadence: "once", features: [] },
    ]) }))).toThrow(/unique/i);
    expect(() => parseServiceCatalogueForm(form({ pricing: "[]" }))).toThrow();
    expect(() => parseServiceCatalogueForm(form({ serviceSlug: "web-development" }))).toThrow();
  });

  it("provides an admin edit path for every database-backed service and the website package editor", () => {
    const servicesPage = readFileSync(join(process.cwd(), "app/(admin)/admin/services/page.tsx"), "utf8");
    const serviceEditor = readFileSync(join(process.cwd(), "app/(admin)/admin/services/[slug]/page.tsx"), "utf8");
    const dashboard = readFileSync(join(process.cwd(), "app/(admin)/admin/page.tsx"), "utf8");
    const webEditor = readFileSync(join(process.cwd(), "app/(admin)/admin/packages/[id]/page.tsx"), "utf8");
    for (const slug of ["seo", "digital-marketing", "business-documentation"]) {
      expect(servicesPage).toContain(slug);
      expect(serviceEditor).toContain(slug);
    }
    expect(dashboard).toContain('href="/admin/services"');
    expect(dashboard).toContain('href="/admin/packages"');
    expect(webEditor).toContain("updatePackageAction");
    expect(webEditor).toContain("updatePriceAction");
  });

  it("saves through the protected database action and invalidates public service pages", () => {
    const actions = readFileSync(join(process.cwd(), "lib/admin/catalogue-actions.ts"), "utf8");
    const cache = readFileSync(join(process.cwd(), "lib/admin/catalogue-cache.ts"), "utf8");
    expect(actions).toMatch(/await requireCatalogueAdmin\(\);\s+const parsed = parseServiceCatalogueForm\(data\);/);
    expect(actions).toContain("db.update(serviceCatalogue).set");
    expect(actions).toContain("pricing: parsed.pricing");
    expect(actions).toContain("addons: parsed.addons");
    expect(actions).toMatch(/refresh\(\);\s+redirect\(`\/admin\/services\/\$\{parsed\.serviceSlug\}\?saved=1`\)/);
    expect(cache).toContain('revalidatePath("/services/[slug]", "page")');
  });
});
