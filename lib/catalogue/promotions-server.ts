import "server-only";
import { orderPublicPromotions } from "./promotion-format";
import type { Promotion } from "./promotion-types";
import { loadPublicWebPriceOptions, loadPublicPromotionData, databaseCatalogueEnabled } from "./server";
import { projectPromotion, type CampaignTarget } from "./promotion-projection";

async function databasePromotions(now = new Date()): Promise<Promotion[]> {
  const [data, prices] = await Promise.all([
    loadPublicPromotionData(),
    loadPublicWebPriceOptions(),
  ]);
  if (!data || !prices) return [];
  return data.rows.flatMap(row => {
    const promotion = projectPromotion(row, data.targets as CampaignTarget[], prices, now);
    return promotion ? [promotion] : [];
  });
}

/** Catalogue mode NEVER falls back to hard-coded campaigns. */
export async function loadPublicPromotions(): Promise<Promotion[]> {
  if (!databaseCatalogueEnabled()) return [];
  return orderPublicPromotions(await databasePromotions());
}
export async function loadActivePromotions(): Promise<Promotion[]> {
  if (!databaseCatalogueEnabled()) return [];
  return orderPublicPromotions((await databasePromotions()).filter(p => p.status === "active"));
}
export async function loadFeaturedPromotion(): Promise<Promotion | undefined> {
  if (!databaseCatalogueEnabled()) return undefined;
  const active = await loadActivePromotions();
  return active.find(p => p.isFeatured);
}
export async function loadPromotionBySlug(slug: string, now = new Date()): Promise<Promotion | undefined> {
  if (!databaseCatalogueEnabled()) return undefined;
  return (await databasePromotions(now)).find(p => p.slug === slug);
}

/** Promotion pages are generated from published database rows only. */
export function getStaticPromotionSlugs(): string[] {
  return [];
}
