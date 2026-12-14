import { revalidatePath, updateTag } from "next/cache";
import { WEB_CATALOGUE_CACHE_TAGS } from "@/lib/catalogue/server";

/** Expire all cached public catalogue data after a successful catalogue write. */
export function refreshCatalogueCache(changedPromotionPaths: string[] = []) {
  updateTag(WEB_CATALOGUE_CACHE_TAGS.packages);
  updateTag(WEB_CATALOGUE_CACHE_TAGS.prices);
  updateTag(WEB_CATALOGUE_CACHE_TAGS.promotions);
  updateTag(WEB_CATALOGUE_CACHE_TAGS.serviceCatalogue);
  revalidatePath("/");
  revalidatePath("/pricing");
  revalidatePath("/services/web-development");
  revalidatePath("/services/[slug]", "page");
  revalidatePath("/contact");
  revalidatePath("/locations/[slug]", "page");
  revalidatePath("/promotions");
  revalidatePath("/promotions/[slug]", "page");
  revalidatePath("/sitemap.xml");
  for (const path of changedPromotionPaths) revalidatePath(path);
  revalidatePath("/admin/packages");
  revalidatePath("/admin/promotions");
  revalidatePath("/admin/services");
  revalidatePath("/admin/services/[slug]", "page");
}
