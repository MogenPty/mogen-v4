import { beforeEach, describe, expect, it, vi } from "vitest";
import { WEB_CATALOGUE_CACHE_TAGS } from "@/lib/catalogue/server";

const cacheCalls = vi.hoisted(() => ({
  updateTag: vi.fn(),
  revalidatePath: vi.fn(),
}));

vi.mock("server-only", () => ({}));
vi.mock("next/cache", () => ({
  ...cacheCalls,
  unstable_cache: (fn: (...args: unknown[]) => unknown) => fn,
}));
vi.mock("@/db/catalogue", () => ({
  getAllPromotionTargets: vi.fn(),
  getAllPublicWebPromotionRows: vi.fn(),
  getPublishedWebPackages: vi.fn(),
  getPublishedWebPriceOptions: vi.fn(),
  getPublishedServiceCatalogue: vi.fn(),
  getWebLocationOffer: vi.fn(),
}));

import { refreshCatalogueCache } from "@/lib/admin/catalogue-cache";

describe("catalogue cache refresh", () => {
  beforeEach(() => {
    cacheCalls.updateTag.mockClear();
    cacheCalls.revalidatePath.mockClear();
  });

  it("expires all public price and promotion data after catalogue writes", () => {
    refreshCatalogueCache(["/promotions/spring-offer"]);

    expect(cacheCalls.updateTag.mock.calls).toEqual([
      [WEB_CATALOGUE_CACHE_TAGS.packages],
      [WEB_CATALOGUE_CACHE_TAGS.prices],
      [WEB_CATALOGUE_CACHE_TAGS.promotions],
      [WEB_CATALOGUE_CACHE_TAGS.serviceCatalogue],
    ]);
    expect(cacheCalls.revalidatePath).toHaveBeenCalledWith("/promotions/spring-offer");
    expect(cacheCalls.revalidatePath).toHaveBeenCalledWith("/services/[slug]", "page");
    expect(cacheCalls.revalidatePath).toHaveBeenCalledWith("/contact");
    expect(cacheCalls.revalidatePath).toHaveBeenCalledWith("/admin/services/[slug]", "page");
  });
});
