"use client";

import { useState } from "react";
import type { EnquiryAttribution } from "@/lib/enquiry/enquiry";
import EnquiryModal, { type EnquiryContext, type EnquiryPaymentOption } from "./enquiry-modal";
import PackageTierGrid, { type PackageTierGridProps } from "./package-tier-grid";

type OfferContext = Extract<EnquiryContext, { type: "package" }>;

interface HomepageOffersProps {
  packages: PackageTierGridProps["packages"] | null;
  prices: EnquiryPaymentOption[];
  attribution?: EnquiryAttribution;
}

export default function HomepageOffers({
  packages,
  prices,
  attribution,
}: Readonly<HomepageOffersProps>) {
  const [context, setContext] = useState<OfferContext | null>(null);

  return (
    <>
      {packages && (
        <PackageTierGrid
          packages={packages}
          attribution={attribution}
          onEnquireClick={(packageId) => setContext({ type: "package", packageId })}
        />
      )}
      {context && (
        <EnquiryModal
          open
          onClose={() => setContext((current) => current === context ? null : current)}
          context={context}
          packageName={packages?.find((pkg) => pkg.id === context.packageId)?.name}
          prices={prices}
          attribution={attribution}
        />
      )}
    </>
  );
}
