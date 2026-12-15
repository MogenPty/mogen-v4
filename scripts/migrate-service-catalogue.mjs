import { neon } from "@neondatabase/serverless";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { loadDatabaseEnvironment } from "./lib/database-environment.mjs";

const apply = process.argv.includes("--apply");
const database = loadDatabaseEnvironment({ operation: "Service catalogue migration" });
const confirmation = process.argv.find(value => value.startsWith("--confirm="))?.slice("--confirm=".length);
const expectedConfirmation = `migrate-service-catalogue-${database.target}`;

if (database.host.includes("-pooler")) {
  throw new Error("[database-safety] Service catalogue migration requires a direct, non-pooled Neon connection.");
}

const sql = neon(database.databaseUrl);
const [tableState] = await sql`SELECT to_regclass('public.service_catalogue') AS table_name`;
const existing = tableState?.table_name ? await sql`
  SELECT service_slug, status
  FROM public.service_catalogue
  ORDER BY service_slug
` : [];

console.log(`Verified target: ${database.target} (${database.host})`);
console.log(`Existing service catalogue rows: ${existing.length}`);
console.table(existing);

if (!apply) {
  console.log(`No database changes made. Apply requires --apply --confirm=${expectedConfirmation}`);
  process.exit(0);
}
if (confirmation !== expectedConfirmation) {
  throw new Error(`[database-safety] Refusing database write without --confirm=${expectedConfirmation}.`);
}

const source = await readFile(resolve(process.cwd(), "drizzle", "0013_service_catalogue.sql"), "utf8");
const statements = source
  .split(/;\s*(?:\r?\n|$)/)
  .map(statement => statement.trim())
  .filter(statement => statement && statement !== "BEGIN" && statement !== "COMMIT");

await sql.transaction(statements.map(statement => sql.query(statement)), {
  isolationLevel: "Serializable",
});

const verified = await sql`
  SELECT service_slug, status, jsonb_array_length(pricing)::integer AS packages,
         jsonb_array_length(addons)::integer AS addons
  FROM public.service_catalogue
  ORDER BY service_slug
`;
const expected = ["business-documentation", "digital-marketing", "seo"];
if (verified.length !== expected.length || verified.some((row, index) =>
  row.service_slug !== expected[index] || row.status !== "published" || row.packages < 1 || row.addons < 1
)) {
  throw new Error(`[migration] Service catalogue verification failed (${verified.length}/3 published rows).`);
}

console.table(verified);
console.log("Service catalogue migration committed and verified: all three service price catalogues are published.");
