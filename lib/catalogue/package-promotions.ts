import type { Promotion, PromotionPricePoint } from "./promotion-types";

export interface PackagePromotionOffer {
  promotion: Promotion;
  pricing: PromotionPricePoint[];
}

export interface PackagePromotionPrice {
  promotion: Promotion;
  price: PromotionPricePoint;
}

/** Keep each active campaign with only the discounted price lines for its package. */
export function getPackagePromotionOffers(
  packageId: string,
  promotions: readonly Promotion[],
): PackagePromotionOffer[] {
  return promotions
    .filter((promotion) => promotion.status === "active" && promotion.relatedPackage === packageId)
    .map((promotion) => ({
      promotion,
      pricing: promotion.pricing.filter((line) => Boolean(line.promotional)),
    }))
    .filter((offer) => offer.pricing.length > 0);
}

/** Return the current discount for one exact published billing choice. */
export function getPackagePromotionPrice(
  packageId: string,
  priceOptionId: string,
  promotions: readonly Promotion[],
): PackagePromotionPrice | undefined {
  for (const promotion of promotions) {
    if (promotion.status !== "active" || promotion.relatedPackage !== packageId) continue;
    const price = promotion.pricing.find((line) =>
      line.priceOptionId === priceOptionId && Boolean(line.promotional),
    );
    if (price) return { promotion, price };
  }
  return undefined;
}
