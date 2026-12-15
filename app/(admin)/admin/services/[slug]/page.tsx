import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import AdminServiceCatalogueForm from "@/components/mogen/admin-service-catalogue-form";
import { getCatalogueDb } from "@/db/client";
import { serviceCatalogue } from "@/db/schema";
import { requireCatalogueAdmin } from "@/lib/admin/access";

export const dynamic = "force-dynamic";

const serviceNames: Record<string, string> = {
  seo: "SEO",
  "digital-marketing": "Digital Marketing",
  "business-documentation": "Business Documentation",
};

export default async function EditServiceCataloguePage({ params, searchParams }: Readonly<{
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ saved?: string }>;
}>) {
  await requireCatalogueAdmin();
  const [{ slug }, { saved }] = await Promise.all([params, searchParams]);
  if (!serviceNames[slug]) notFound();
  const [catalogue] = await getCatalogueDb().select().from(serviceCatalogue)
    .where(eq(serviceCatalogue.serviceSlug, slug)).limit(1);
  if (!catalogue) notFound();
  return (
    <main className="min-h-screen bg-bone px-6 py-14 text-ink lg:px-10">
      <div className="mx-auto max-w-5xl">
        <nav className="flex gap-5 text-sm font-semibold text-catalyst">
          <Link href="/admin">Admin</Link><Link href="/admin/services">Service catalogues</Link>
          <Link href={`/services/${slug}`} target="_blank">View public page</Link>
        </nav>
        <h1 className="mt-10 font-display text-4xl font-black">Edit {serviceNames[slug]}</h1>
        <p className="mt-3 max-w-3xl text-muted-foreground">Changes update the database-backed pricing and add-ons on the public {serviceNames[slug]} page. Editorial copy is managed in the application source.</p>
        <AdminServiceCatalogueForm
          serviceSlug={slug}
          status={catalogue.status as "draft" | "published" | "retired"}
          pricing={catalogue.pricing}
          addons={catalogue.addons}
          saved={saved === "1"}
        />
      </div>
    </main>
  );
}
