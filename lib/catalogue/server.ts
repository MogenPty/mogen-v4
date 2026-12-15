import "server-only";
import { unstable_cache } from "next/cache";
import {
  getAllPromotionTargets,
  getAllPublicWebPromotionRows,
  getPublishedWebPackages,
  getPublishedWebPriceOptions,
  getPublishedServiceCatalogue,
  getWebLocationOffer,
} from "@/db/catalogue";
import { isPublicWebPrice, type WebPriceOption } from "./commercial";
import { projectLocationOffer } from "./location-offer";
import { isPublishedServiceCatalogue } from "./service-validation";

const defaultCatalogueCacheSeconds = 24 * 60 * 60;
const configuredCacheSeconds = Number(
  process.env.MOGEN_WEB_CATALOGUE_CACHE_SECONDS,
);
export const WEB_CATALOGUE_CACHE_SECONDS =
  Number.isSafeInteger(configuredCacheSeconds) && configuredCacheSeconds > 0
    ? configuredCacheSeconds
    : defaultCatalogueCacheSeconds;

export const WEB_CATALOGUE_CACHE_TAGS = {
  packages: "web-catalogue-packages",
  prices: "web-catalogue-prices",
  promotions: "web-catalogue-promotions",
  serviceCatalogue: "service-catalogue",
} as const;

const getCachedServiceCatalogue = unstable_cache(
  (serviceSlug: string) => getPublishedServiceCatalogue(serviceSlug),
  ["published-service-catalogue-v1"],
  {
    revalidate: WEB_CATALOGUE_CACHE_SECONDS,
    tags: [WEB_CATALOGUE_CACHE_TAGS.serviceCatalogue],
  },
);

function restoreCachedDate(value: Date | null): Date | null {
  if (value === null) return null;
  const restored =
    value instanceof Date ? value : new Date(value as unknown as string);
  return Number.isNaN(restored.getTime()) ? null : restored;
}

const getCachedPublishedWebPackages = unstable_cache(
  () => getPublishedWebPackages(),
  ["published-web-packages-v4"],
  {
    revalidate: WEB_CATALOGUE_CACHE_SECONDS,
    tags: [WEB_CATALOGUE_CACHE_TAGS.packages],
  },
);
const getCachedPublishedWebPrices = unstable_cache(
  () => getPublishedWebPriceOptions(),
  ["published-web-prices-v4"],
  {
    revalidate: WEB_CATALOGUE_CACHE_SECONDS,
    tags: [WEB_CATALOGUE_CACHE_TAGS.prices],
  },
);
const getCachedPublicPromotionRows = unstable_cache(
  () => getAllPublicWebPromotionRows(),
  ["public-web-promotion-rows-v4"],
  {
    revalidate: WEB_CATALOGUE_CACHE_SECONDS,
    tags: [WEB_CATALOGUE_CACHE_TAGS.promotions],
  },
);
const getCachedPromotionTargets = unstable_cache(
  () => getAllPromotionTargets(),
  ["public-web-promotion-targets-v4"],
  {
    revalidate: WEB_CATALOGUE_CACHE_SECONDS,
    tags: [WEB_CATALOGUE_CACHE_TAGS.promotions],
  },
);

/**
 * All public prices and promotions are database-backed. Retained as a
 * compatibility predicate for callers; unset or unrecognized env values
 * also resolve to the database source.
 */
export function databaseCatalogueEnabled(): boolean {
  const configuredSource = process.env.MOGEN_CATALOGUE_SOURCE?.trim().toLowerCase();
  // Database is the only supported backend. Missing, legacy, or unrecognized
  // values normalize to database; no setting can reactivate static prices.
  const source = configuredSource === "database" ? configuredSource : "database";
  return source === "database";
}

export async function loadPublishedServiceCatalogue(serviceSlug: string) {
  if (!databaseCatalogueEnabled()) return null;
  try {
    const row = await getCachedServiceCatalogue(serviceSlug);
    if (!isPublishedServiceCatalogue(row) || row.serviceSlug !== serviceSlug) return null;
    return { pricing: row.pricing, addons: row.addons };
  } catch {
    return null;
  }
}

export async function loadPublishedWebCatalogue() {
  if (!databaseCatalogueEnabled()) return null;
  try {
    return await getCachedPublishedWebPackages();
  } catch {
    return null;
  }
}

export async function loadPublicPromotionData() {
  if (!databaseCatalogueEnabled()) return null;
  try {
    const [rows, targets] = await Promise.all([
      getCachedPublicPromotionRows(),
      getCachedPromotionTargets(),
    ]);
    return { rows, targets };
  } catch {
    return null;
  }
}

export async function loadLocationWebOffer(slug: string) {
  if (!databaseCatalogueEnabled()) return null;
  const [packages, location] = await Promise.all([
    getPublishedWebPackages(),
    getWebLocationOffer(slug),
  ]);
  return projectLocationOffer(location, packages);
}

/**
 * Pricing options remain invisible until BOTH parent package and payment row
 * are published, monetary fields are approved, and effective dates are valid.
 */
export async function loadPublicWebPriceOptions(): Promise<
  WebPriceOption[] | null
> {
  if (!databaseCatalogueEnabled()) return null;
  try {
    const [packages, priceRows] = await Promise.all([
      getCachedPublishedWebPackages(),
      getCachedPublishedWebPrices(),
    ]);
    const ids = new Set(packages.map((pkg) => pkg.id));
    const prices = priceRows.flatMap((price) => {
      const effectiveFrom = restoreCachedDate(price.effectiveFrom);
      const effectiveUntil = restoreCachedDate(price.effectiveUntil);
      if (
        (price.effectiveFrom && !effectiveFrom) ||
        (price.effectiveUntil && !effectiveUntil)
      )
        return [];
      return [{ ...price, effectiveFrom, effectiveUntil }];
    });
    return prices
      .filter((price) => isPublicWebPrice(price as WebPriceOption, ids))
      .map(
        (price) =>
          ({
            id: price.id,
            packageId: price.packageId,
            billingMode: price.billingMode,
            status: price.status,
            currency: price.currency,
            amountCents: price.amountCents,
            setupFeeCents: price.setupFeeCents,
            depositPercent: price.depositPercent,
            minimumMonths: price.minimumMonths,
            initialHostingMonths: price.initialHostingMonths,
            hostingResponsibility: price.hostingResponsibility,
            maintenanceResponsibility: price.maintenanceResponsibility,
            handoverPolicy: price.handoverPolicy,
            effectiveFrom: price.effectiveFrom,
            effectiveUntil: price.effectiveUntil,
          }) as WebPriceOption,
      );
  } catch {
    return null;
  }
}
