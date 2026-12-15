import Link from "next/link";
import { asc } from "drizzle-orm";
import AdminCard from "@/components/mogen/admin-card";
import { getCatalogueDb } from "@/db/client";
import { serviceCatalogue } from "@/db/schema";
import { requireCatalogueAdmin } from "@/lib/admin/access";

export const dynamic = "force-dynamic";

const serviceNames: Record<string, string> = {
  seo: "SEO",
  "digital-marketing": "Digital Marketing",
  "business-documentation": "Business Documentation",
};

export default async function AdminServicesPage() {
  await requireCatalogueAdmin();
  const catalogues = await getCatalogueDb().select().from(serviceCatalogue)
    .orderBy(asc(serviceCatalogue.serviceSlug));
  return (
    <main className="min-h-screen bg-bone px-6 py-14 text-ink lg:px-10">
      <div className="mx-auto max-w-6xl">
        <nav className="mb-8 flex gap-5 text-sm font-semibold text-catalyst">
          <Link href="/admin">Admin</Link><Link href="/admin/packages">Website packages</Link>
        </nav>
        <h1 className="font-display text-4xl font-black">Service catalogues</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">Edit database-backed packages, prices, features, and add-ons for each service. Web Development is managed under Website packages.</p>
        <div className="mt-8 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {catalogues.map((catalogue) => (
            <AdminCard key={catalogue.serviceSlug} as="article" className="p-6">
              <p className="small-caps text-catalyst">{catalogue.status}</p>
              <h2 className="mt-3 font-display text-2xl font-bold">{serviceNames[catalogue.serviceSlug] ?? catalogue.serviceSlug}</h2>
              <p className="mt-3 text-sm text-muted-foreground">{catalogue.pricing.length} packages · {catalogue.addons.length} add-ons</p>
              <Link className="mt-5 inline-block rounded bg-catalyst px-5 py-3 font-semibold text-white hover:opacity-90" href={`/admin/services/${catalogue.serviceSlug}`}>Edit service catalogue</Link>
            </AdminCard>
          ))}
        </div>
      </div>
    </main>
  );
}
