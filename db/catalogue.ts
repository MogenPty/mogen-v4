import "server-only";
import { and, asc, eq } from "drizzle-orm";
import { getCatalogueDb } from "./client";
import { serviceCatalogue, webLocationOffers, webPackages, webPackagePrices, webPromotions, webPromotionPrices } from "./schema";

export async function getPublishedServiceCatalogue(serviceSlug: string) {
  const [catalogue] = await getCatalogueDb().select().from(serviceCatalogue)
    .where(and(eq(serviceCatalogue.serviceSlug, serviceSlug), eq(serviceCatalogue.status, "published")))
    .limit(1);
  return catalogue;
}

export async function getPublishedWebPackages() {
  return getCatalogueDb().select().from(webPackages)
    .where(eq(webPackages.status, "published")).orderBy(asc(webPackages.stage));
}

export async function getPublishedWebPackage(id: string) {
  const results = await getCatalogueDb().select().from(webPackages)
    .where(eq(webPackages.id, id)).limit(1);
  const pkg = results[0];
  return pkg?.status === "published" ? pkg : undefined;
}

export async function getWebLocationOffer(slug: string) {
  const [offer] = await getCatalogueDb().select().from(webLocationOffers)
    .where(eq(webLocationOffers.locationSlug, slug)).limit(1);
  return offer;
}

/** Read-only price options. Draft rows are deliberately available only to admin workflows. */
export async function getWebPackagePriceOptions(packageId: string) {
  return getCatalogueDb().select().from(webPackagePrices)
    .where(eq(webPackagePrices.packageId, packageId))
    .orderBy(asc(webPackagePrices.id));
}

/** Public-facing candidates; callers also apply date/amount guards. */
export async function getPublishedWebPackagePriceOptions(packageId: string) {
  return getCatalogueDb().select().from(webPackagePrices)
    .where(and(eq(webPackagePrices.packageId, packageId), eq(webPackagePrices.status, "published")))
    .orderBy(asc(webPackagePrices.id));
}

/** A campaign may connect to multiple option rows and discounts. */
export async function getWebPromotionPriceTargets(promotionId: string) {
  return getCatalogueDb().select().from(webPromotionPrices)
    .where(eq(webPromotionPrices.promotionId, promotionId));
}

export async function getWebPromotion(id: string) {
  const [promotion] = await getCatalogueDb().select().from(webPromotions)
    .where(eq(webPromotions.id, id)).limit(1);
  return promotion;
}

/** Opt-in public catalogue mode only. Includes no draft payment options. */
export async function getPublishedWebPriceOptions() {
  return getCatalogueDb().select().from(webPackagePrices)
    .where(eq(webPackagePrices.status, "published"))
    .orderBy(asc(webPackagePrices.packageId), asc(webPackagePrices.billingMode));
}

export async function getPublishedWebPriceOption(id: string) {
  const [option] = await getCatalogueDb().select().from(webPackagePrices)
    .where(and(eq(webPackagePrices.id, id), eq(webPackagePrices.status, "published")))
    .limit(1);
  return option;
}

/** Public DB promotion candidates. The server projection applies target/price/date guards. */
export async function getPublicWebPromotionRows() {
  return getCatalogueDb().select().from(webPromotions)
    .where(eq(webPromotions.status, "active"))
    .orderBy(asc(webPromotions.sortOrder), asc(webPromotions.id));
}

/** Includes a scheduled/expired campaign for historical detail if it has a public slug. */
export async function getWebPromotionBySlug(slug: string) {
  const [row] = await getCatalogueDb().select().from(webPromotions)
    .where(eq(webPromotions.slug, slug)).limit(1);
  return row && row.status !== "draft" && row.status !== "archived" ? row : undefined;
}

export async function getAllPublicWebPromotionRows() {
  const campaigns = await getCatalogueDb().select().from(webPromotions)
    .orderBy(asc(webPromotions.sortOrder), asc(webPromotions.id));
  return campaigns.filter(row => row.status !== "draft" && row.status !== "archived");
}

/** All campaign links; public projection validates linked package and payment rows. */
export async function getAllPromotionTargets() {
  return getCatalogueDb().select().from(webPromotionPrices);
}
