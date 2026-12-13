/**
 * Read-only verification of the *published* seven-stage website catalogue.
 * Use only with DATABASE_URL pointing at the Neon branch under examination.
 * Does not migrate, update, publish, or send email.
 *
 * Usage: node scripts/verify-web-pricing-published.mjs --target=development|production
 */
import { neon } from "@neondatabase/serverless";
import { loadDatabaseEnvironment } from "./lib/database-environment.mjs";

const database = loadDatabaseEnvironment({ operation: "Published pricing verification" });
const sql = neon(database.databaseUrl);

const expected = [
  ["seed-once-off", "seed", "once_off", 49900, 0, null, null],
  ["sprout-managed-monthly", "sprout", "managed_monthly", 19900, 0, null, 12],
  ["sprout-once-off", "sprout", "managed_annual", 238800, 0, null, 12],
  ["sprout-self-hosted", "sprout", "self_hosted", 238800, 0, 50, null],
  ["seedling-managed-monthly", "seedling", "managed_monthly", 44900, 0, null, 12],
  ["seedling-once-off", "seedling", "managed_annual", 538800, 0, null, 12],
  ["seedling-self-hosted", "seedling", "self_hosted", 538800, 0, 50, null],
  ["vegetative-managed-monthly", "vegetative", "managed_monthly", 79900, 0, null, 12],
  ["vegetative-once-off", "vegetative", "managed_annual", 958800, 0, null, 12],
  ["vegetative-self-hosted", "vegetative", "self_hosted", 958800, 0, 50, null],
  ["budding-managed-monthly", "budding", "managed_monthly", 119900, 0, null, 12],
  ["budding-once-off", "budding", "managed_annual", 1438800, 0, null, 12],
  ["budding-self-hosted", "budding", "self_hosted", 1438800, 0, 50, null],
  ["flowering-managed-monthly", "flowering", "managed_monthly", 179900, 0, null, 12],
  ["flowering-once-off", "flowering", "managed_annual", 2158800, 0, null, 12],
  ["flowering-self-hosted", "flowering", "self_hosted", 2158800, 0, 50, null],
];
const expectedIds = new Set(expected.map(row => row[0]));
const packageIds = new Set(["seed", "sprout", "seedling", "vegetative", "budding", "flowering", "ripening"]);
const expectedFeatured = new Map([["maboloka", "sprout"], ["soshanguve", "vegetative"], ["centurion", "flowering"]]);

try {
  const [packages, prices, offers] = await Promise.all([
    sql`SELECT id, status FROM public.web_packages ORDER BY stage`,
    sql`SELECT id, package_id, billing_mode, status, currency, amount_cents, setup_fee_cents,
               deposit_percent, minimum_months
         FROM public.web_package_prices ORDER BY package_id, billing_mode`,
    sql`SELECT location_slug, featured_package_id FROM public.web_location_offers ORDER BY location_slug`,
  ]);
  const errors = [];
  if (packages.length !== 7) errors.push(`Expected 7 packages, found ${packages.length}.`);
  for (const p of packages) {
    if (!packageIds.has(p.id) || p.status !== "published") errors.push(`Unexpected/unpublished package: ${p.id} (${p.status}).`);
  }
  if (prices.length !== expected.length) errors.push(`Expected exactly 16 pricing options, found ${prices.length}.`);
  const byId = new Map(prices.map(p => [p.id, p]));
  for (const [id, packageId, mode, amount, setup, deposit, minimumMonths] of expected) {
    const row = byId.get(id);
    if (!row) { errors.push(`Missing option: ${id}`); continue; }
    if (row.package_id !== packageId || row.billing_mode !== mode ||
        row.status !== "published" || row.currency !== "ZAR" ||
        row.amount_cents !== amount || row.setup_fee_cents !== setup ||
        row.deposit_percent !== deposit || row.minimum_months !== minimumMonths) {
      errors.push(`Incorrect publication or price: ${id}`);
    }
  }
  for (const row of prices) if (!expectedIds.has(row.id)) errors.push(`Unexpected option: ${row.id}`);
  const byLocation = new Map(offers.map(o => [o.location_slug, o.featured_package_id]));
  if (offers.length !== 3) errors.push(`Expected 3 location offers, found ${offers.length}.`);
  for (const [slug, featured] of expectedFeatured) {
    if (byLocation.get(slug) !== featured) errors.push(`Incorrect featured package for ${slug}.`);
  }
  console.table(prices.map(p => ({
    package: p.package_id, mode: p.billing_mode, status: p.status,
    priceZar: p.amount_cents / 100, setupZar: p.setup_fee_cents / 100
  })));
  if (errors.length > 0) {
    for (const error of errors) console.error("ERROR:", error);
    process.exitCode = 1;
  } else {
    console.log("Published catalogue verification PASSED: 7 packages, 16 prices, 3 featured locations. Ripening remains quotation-only.");
    console.log("This verifies this DATABASE_URL only, NOT deployment or production website visibility.");
  }
} catch (e) {
  console.error("Published pricing verification failed: check DATABASE_URL and migration state.");
  console.error(e instanceof Error ? e.message.replace(/postgresql:\/\/\S+/g, "[REDACTED_CONNECTION]") : String(e));
  process.exitCode = 1;
}
