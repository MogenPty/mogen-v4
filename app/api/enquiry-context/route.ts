import { getEffectiveStatus } from "@/data/promotions";
import { getPackage } from "@/data/packages";
import { databaseCatalogueEnabled, loadPublicWebPriceOptions, loadPublishedWebCatalogue } from "@/lib/catalogue/server";
import { loadPromotionBySlug } from "@/lib/catalogue/promotions-server";
import { buildAuditEnquiryMessage, parseEnquiryContext, resolveEnquiryDetails } from "@/lib/enquiry/enquiry";
import type { PopupEnquiry } from "@/components/mogen/enquiry-popup-host";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const input = parseEnquiryContext(params);
  const details = resolveEnquiryDetails({ ...input, promotion: undefined });
  const candidate = input.promotion ? await loadPromotionBySlug(input.promotion) : undefined;
  const requestedPriceOption = params.get("priceOption");
  const promotion = candidate &&
    getEffectiveStatus(candidate) === "active" &&
    (!input.package || input.package === candidate.relatedPackage) &&
    (requestedPriceOption === null ||
      (candidate.targetPriceOptionIds ?? [candidate.targetPriceOptionId]).includes(requestedPriceOption))
    ? candidate : undefined;
  const packageId = promotion?.relatedPackage ?? input.package;
  const catalogueEnabled = databaseCatalogueEnabled();
  const publicPackages = catalogueEnabled && packageId &&
    (!details.package || details.package.serviceSlug === "web-development" || promotion?.source === "database")
    ? await loadPublishedWebCatalogue()
    : undefined;
  const dbPackage = publicPackages?.find(pkg => pkg.id === packageId);
  const knownPackage = promotion ? getPackage(packageId) : details.package;
  const staticPackage = knownPackage?.serviceSlug === "web-development"
    ? undefined : knownPackage;
  const selectedPackage = dbPackage ?? staticPackage;
  const serviceSlug = promotion?.relatedService ?? (dbPackage ? "web-development" : details.service?.slug);
  const prices = dbPackage
    ? (await loadPublicWebPriceOptions() ?? []).flatMap(({ id, packageId, billingMode, amountCents, setupFeeCents }) =>
        packageId === dbPackage.id && amountCents !== null ? [{ id, packageId, billingMode, amountCents, setupFeeCents }] : [])
    : [];

  const payload: PopupEnquiry = {
    context: promotion ? { type: "promotion", promotion }
      : selectedPackage ? { type: "package", packageId: selectedPackage.id }
      : serviceSlug ? { type: "service", serviceSlug } : { type: "general" },
    packageName: selectedPackage?.name,
    prices,
    attribution: details.attribution,
    initialPriceOptionId: requestedPriceOption ?? promotion?.targetPriceOptionId,
    initialMessage: promotion ? undefined : buildAuditEnquiryMessage(details.website),
  };
  return Response.json(payload, { headers: { "Cache-Control": "no-store" } });
}
