"use client";

import { useState } from "react";
import type { EnquiryAttribution } from "@/lib/enquiry/enquiry";
import EnquiryModal, { type EnquiryContext, type EnquiryPaymentOption } from "./enquiry-modal";
import PackageTierGrid, { type PackageTierGridProps } from "./package-tier-grid";
import type { Promotion } from "@/lib/catalogue/promotion-types";

interface HomepageOffersProps {
  packages: PackageTierGridProps["packages"] | null;
  prices: EnquiryPaymentOption[];
  promotions: Promotion[];
  attribution?: EnquiryAttribution;
}

export default function HomepageOffers({
  packages,
  prices,
  promotions,
  attribution,
}: Readonly<HomepageOffersProps>) {
  const [context, setContext] = useState<EnquiryContext | null>(null);
  const contextPackageId = context?.type === "promotion"
    ? context.promotion.relatedPackage
    : context?.type === "package" ? context.packageId : undefined;

  return (
    <>
      {packages && (
        <PackageTierGrid
          packages={packages}
          promotions={promotions}
          attribution={attribution}
          onEnquireClick={(packageId, promotion) => setContext(
            promotion ? { type: "promotion", promotion } : { type: "package", packageId },
          )}
        />
      )}
      {context && (
        <EnquiryModal
          open
          onClose={() => setContext((current) => current === context ? null : current)}
          context={context}
          packageName={packages?.find((pkg) => pkg.id === contextPackageId)?.name}
          prices={prices}
          attribution={attribution}
        />
      )}
    </>
  );
}
