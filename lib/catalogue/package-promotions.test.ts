import { describe, expect, it } from "vitest";
import type { Promotion } from "@/lib/catalogue/promotion-types";
import { getPackagePromotionOffers, getPackagePromotionPrice } from "@/lib/catalogue/package-promotions";

const promotion = (overrides: Partial<Promotion> = {}): Promotion => ({
  id: "seedling-offer",
  slug: "seedling-offer",
  name: "Seedling offer",
  shortDescription: "Save on a managed website",
  description: "Promotion terms",
  status: "active",
  isFeatured: true,
  sortOrder: 1,
  relatedPackage: "seedling",
  pricing: [
    { label: "Monthly subscription", regular: "R 449", promotional: "R 400", cadence: "/month", priceOptionId: "seedling-managed-monthly", appliesTo: "recurring" },
    { label: "Self-hosted project", regular: "R 5,388", promotional: "R 4,900", cadence: "once-off", priceOptionId: "seedling-self-hosted", appliesTo: "project" },
  ],
  eligibility: [], terms: [], images: [], cta: { label: "Enquire", href: "/contact" },
  ...overrides,
});

describe("package promotion cards", () => {
  it("returns all public promotional price lines for their matching package", () => {
    const offers = getPackagePromotionOffers("seedling", [
      promotion(),
      promotion({ id: "sprout-offer", slug: "sprout-offer", relatedPackage: "sprout" }),
    ]);

    expect(offers).toHaveLength(1);
    expect(offers[0].promotion.slug).toBe("seedling-offer");
    expect(offers[0].pricing.map((line) => line.promotional)).toEqual(["R 400", "R 4,900"]);
  });

  it("omits campaigns without a discounted price and returns no offer for unrelated packages", () => {
    expect(getPackagePromotionOffers("budding", [promotion()])).toEqual([]);
    expect(getPackagePromotionOffers("seedling", [promotion({ pricing: [{ label: "Monthly", regular: "R 449", priceOptionId: "seedling-managed-monthly" }] })])).toEqual([]);
  });

  it("matches a starting-price discount by the exact payment-option ID", () => {
    const match = getPackagePromotionPrice("seedling", "seedling-managed-monthly", [promotion()]);
    expect(match?.price.regular).toBe("R 449");
    expect(match?.price.promotional).toBe("R 400");
    expect(getPackagePromotionPrice("seedling", "seedling-managed-annual", [promotion()])).toBeUndefined();
    expect(getPackagePromotionPrice("sprout", "seedling-managed-monthly", [promotion()])).toBeUndefined();
  });
});
