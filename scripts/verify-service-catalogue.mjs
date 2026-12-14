/**
 * Read-only verification of database-backed SEO, Digital Marketing, and
 * Business Documentation package prices and add-ons.
 * Usage: node scripts/verify-service-catalogue.mjs --target=development|production
 */
import { neon } from "@neondatabase/serverless";
import { loadDatabaseEnvironment } from "./lib/database-environment.mjs";

const database = loadDatabaseEnvironment({ operation: "Service catalogue verification" });
const sql = neon(database.databaseUrl);
const expectedServices = ["seo", "digital-marketing", "business-documentation"];

function nonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

try {
  const rows = await sql`
    SELECT service_slug, status, pricing, addons
    FROM public.service_catalogue
    ORDER BY service_slug
  `;
  const errors = [];
  const bySlug = new Map(rows.map(row => [row.service_slug, row]));

  if (rows.length !== expectedServices.length) {
    errors.push(`Expected ${expectedServices.length} service catalogues, found ${rows.length}.`);
  }

  for (const serviceSlug of expectedServices) {
    const row = bySlug.get(serviceSlug);
    if (!row) {
      errors.push(`Missing database catalogue: ${serviceSlug}.`);
      continue;
    }
    if (row.status !== "published") errors.push(`${serviceSlug} is not published.`);
    if (!Array.isArray(row.pricing) || row.pricing.length === 0) {
      errors.push(`${serviceSlug} has no database packages/prices.`);
    } else {
      const packageIds = new Set();
      for (const [index, item] of row.pricing.entries()) {
        if (!item || !nonEmptyString(item.name) || !nonEmptyString(item.packageId) ||
            !nonEmptyString(item.price) || !nonEmptyString(item.cadence) ||
            !Array.isArray(item.features) || item.features.some(feature => !nonEmptyString(feature))) {
          errors.push(`${serviceSlug} package row ${index + 1} has incomplete price or package details.`);
        }
        if (item?.packageId && packageIds.has(item.packageId)) {
          errors.push(`${serviceSlug} contains duplicate package ID ${item.packageId}.`);
        }
        if (item?.packageId) packageIds.add(item.packageId);
      }
    }
    if (!Array.isArray(row.addons)) {
      errors.push(`${serviceSlug} add-ons are not a database array.`);
    } else {
      for (const [index, addon] of row.addons.entries()) {
        if (!addon || !nonEmptyString(addon.name) || !nonEmptyString(addon.price) ||
            !nonEmptyString(addon.description)) {
          errors.push(`${serviceSlug} add-on row ${index + 1} has incomplete price or details.`);
        }
      }
    }
  }

  console.table(rows.map(row => ({
    service: row.service_slug,
    status: row.status,
    packagesWithPrices: Array.isArray(row.pricing) ? row.pricing.length : 0,
    addOnsWithPrices: Array.isArray(row.addons) ? row.addons.length : 0,
  })));

  if (errors.length) {
    errors.forEach(error => console.error("ERROR:", error));
    process.exitCode = 1;
  } else {
    console.log("Service catalogue verification PASSED: all three service price catalogues are published in the database.");
    console.log(`This verifies the ${database.target} database only, not website deployment or visibility.`);
  }
} catch (error) {
  console.error("Service catalogue verification failed; confirm the selected Neon branch and migration state.");
  console.error(error instanceof Error ? error.message.replace(/postgresql:\/\/\S+/g, "[REDACTED_CONNECTION]") : String(error));
  process.exitCode = 1;
}
