import type { Promotion, PromotionStatus } from "./promotion-types";

export function formatPromotionPrice(value: string, cadence?: string): string {
  const v = value.trim();
  const c = cadence?.trim();
  if (!c) return v;
  const norm = (s: string) => s.toLowerCase().replace(/\s+/g, "");
  if (norm(v).endsWith(norm(c))) return v;
  if (/\/\s*month$/i.test(v) && /^\/\s*month$/i.test(c)) return v;
  if (/^\//.test(c)) return `${v}${c.startsWith("/ ") ? c.slice(1) : c}`;
  return `${v} ${c}`;
}

export function needsCadenceSuffix(value: string, cadence?: string): boolean {
  return Boolean(cadence?.trim()) && formatPromotionPrice(value, cadence) !== value.trim();
}

export function getFeaturedPricePoint(promotion: Promotion) {
  return promotion.pricing.find((line) => line.featured)
    ?? promotion.pricing.find((line) => line.promotional)
    ?? promotion.pricing[0];
}

export function getEffectiveStatus(promotion: Promotion, today = new Date().toISOString().slice(0, 10)): PromotionStatus {
  if (promotion.status === "draft" || promotion.status === "archived" || promotion.status === "expired") return promotion.status;
  // The DB projection evaluates timestamp-precision start/end instants. Do
  // not re-evaluate its result using the lossy date-only fields below.
  if (promotion.source === "database") return promotion.status;
  const start = promotion.startDate;
  const end = promotion.endDate;
  if (end && today > end) return "expired";
  if (promotion.status === "scheduled") return start && today >= start ? "active" : "scheduled";
  if (start && today < start) return "scheduled";
  return promotion.status;
}

export function getPromotionStatusLabel(status: PromotionStatus): string {
  switch (status) {
    case "active": return "Active";
    case "scheduled": return "Coming soon";
    case "expired": return "Promotion ended";
    case "archived": return "Archived";
    case "draft": return "Draft";
  }
}

export function todayISO(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Public promotion discovery is explicitly featured only; there is no static campaign fallback. */
export function isFallbackFeaturingEnabled(): boolean {
  return false;
}

export function orderPublicPromotions<T extends Promotion>(promotions: T[]): T[] {
  const rank = (promotion: Promotion) => {
    const status = getEffectiveStatus(promotion);
    if (status === "active" && promotion.isFeatured) return 0;
    if (status === "active") return 1;
    if (status === "scheduled") return 2;
    return 3;
  };
  return [...promotions].filter(p => p.status !== "draft" && p.status !== "archived")
    .sort((a, b) => rank(a) - rank(b) || a.sortOrder - b.sortOrder);
}
