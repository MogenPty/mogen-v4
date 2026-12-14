import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const cacheEntries = vi.hoisted(() => [] as Array<{
  keyParts: string[];
  options: { revalidate?: number; tags?: string[] };
}>);
const getPublishedServiceCatalogue = vi.hoisted(() => vi.fn());

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  unstable_cache: (
    fn: (...args: unknown[]) => unknown,
    keyParts: string[],
    options: { revalidate?: number; tags?: string[] },
  ) => {
    cacheEntries.push({ keyParts, options });
    return fn;
  },
}));
vi.mock("@/db/catalogue", () => ({
  getAllPromotionTargets: vi.fn(),
  getAllPublicWebPromotionRows: vi.fn(),
  getPublishedWebPackages: vi.fn(),
  getPublishedWebPriceOptions: vi.fn(),
  getPublishedServiceCatalogue,
  getWebLocationOffer: vi.fn(),
}));

import {
  databaseCatalogueEnabled,
  loadPublishedServiceCatalogue,
  WEB_CATALOGUE_CACHE_SECONDS,
  WEB_CATALOGUE_CACHE_TAGS,
} from "@/lib/catalogue/server";
import { SERVICES } from "@/data/services";

describe("public catalogue source policy", () => {
  beforeEach(() => {
    vi.stubEnv("MOGEN_CATALOGUE_SOURCE", "database");
    getPublishedServiceCatalogue.mockReset();
  });

  afterEach(() => vi.unstubAllEnvs());

  it.each([undefined, "", "legacy-static", "unknown", "DATABASE"])(
    "defaults %s catalogue source to the database",
    (source) => {
      if (source === undefined) delete process.env.MOGEN_CATALOGUE_SOURCE;
      else vi.stubEnv("MOGEN_CATALOGUE_SOURCE", source);

      expect(databaseCatalogueEnabled()).toBe(true);
    },
  );

  it("keeps service prices and add-ons out of the static service registry", () => {
    const publicServiceCopy = SERVICES.filter((service) => service.slug !== "web-development");

    expect(publicServiceCopy).toHaveLength(3);
    for (const service of publicServiceCopy) {
      expect(service).not.toHaveProperty("pricing");
      expect(service).not.toHaveProperty("addons");
    }
  });

  it("returns only published database package prices and add-ons", async () => {
    const databaseRow = {
      serviceSlug: "seo",
      status: "published",
      pricing: [{ name: "Ignition", packageId: "ignition", price: "R8,500", cadence: "/ month", features: ["Monthly SEO"] }],
      addons: [{ name: "Extra location", price: "R2,500 / mo", description: "One more location" }],
    };
    getPublishedServiceCatalogue.mockResolvedValue(databaseRow);

    await expect(loadPublishedServiceCatalogue("seo")).resolves.toEqual({
      pricing: databaseRow.pricing,
      addons: databaseRow.addons,
    });
    expect(getPublishedServiceCatalogue).toHaveBeenCalledWith("seo");
  });

  it("does not fall back to historical prices when a DB row is missing or unavailable", async () => {
    getPublishedServiceCatalogue.mockResolvedValue(undefined);
    await expect(loadPublishedServiceCatalogue("seo")).resolves.toBeNull();

    getPublishedServiceCatalogue.mockRejectedValueOnce(new Error("database unavailable"));
    await expect(loadPublishedServiceCatalogue("seo")).resolves.toBeNull();
  });

  it("rejects malformed rows and rows belonging to a different service", async () => {
    getPublishedServiceCatalogue.mockResolvedValueOnce({
      serviceSlug: "seo",
      status: "published",
      pricing: [],
      addons: [],
    });
    await expect(loadPublishedServiceCatalogue("seo")).resolves.toBeNull();

    getPublishedServiceCatalogue.mockResolvedValueOnce({
      serviceSlug: "digital-marketing",
      status: "published",
      pricing: [{ name: "Growth", packageId: "growth", price: "R7,500", cadence: "/ month", features: ["Social content"] }],
      addons: [],
    });
    await expect(loadPublishedServiceCatalogue("seo")).resolves.toBeNull();
  });

  it("caches service pricing for the shared catalogue TTL and its invalidation tag", () => {
    const serviceCache = cacheEntries.find(({ keyParts }) => keyParts.includes("published-service-catalogue-v1"));

    expect(WEB_CATALOGUE_CACHE_TAGS.serviceCatalogue).toBe("service-catalogue");
    expect(serviceCache?.options).toEqual({
      revalidate: WEB_CATALOGUE_CACHE_SECONDS,
      tags: [WEB_CATALOGUE_CACHE_TAGS.serviceCatalogue],
    });
  });
});
