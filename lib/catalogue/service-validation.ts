import type { ServiceAddon, ServicePricing } from "./service-types";

export interface PublishedServiceCatalogue {
  serviceSlug: string;
  status: "published";
  pricing: ServicePricing[];
  addons: ServiceAddon[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isServicePricing(value: unknown): value is ServicePricing {
  return isRecord(value) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.packageId) &&
    isNonEmptyString(value.price) &&
    isNonEmptyString(value.cadence) &&
    Array.isArray(value.features) &&
    value.features.every(isNonEmptyString) &&
    (value.featured === undefined || typeof value.featured === "boolean");
}

function isServiceAddon(value: unknown): value is ServiceAddon {
  return isRecord(value) &&
    isNonEmptyString(value.name) &&
    isNonEmptyString(value.price) &&
    isNonEmptyString(value.description);
}

/** Reject incomplete or malformed database rows instead of displaying stale/static prices. */
export function isPublishedServiceCatalogue(
  value: unknown,
): value is PublishedServiceCatalogue {
  return isRecord(value) &&
    isNonEmptyString(value.serviceSlug) &&
    value.status === "published" &&
    Array.isArray(value.pricing) &&
    value.pricing.length > 0 &&
    value.pricing.every(isServicePricing) &&
    Array.isArray(value.addons) &&
    value.addons.every(isServiceAddon);
}
