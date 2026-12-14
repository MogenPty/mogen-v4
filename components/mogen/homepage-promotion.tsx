"use client";

import { useState } from "react";
import type { Promotion } from "@/lib/catalogue/promotion-types";
import type { EnquiryAttribution } from "@/lib/enquiry/enquiry";
import EnquiryModal, { type EnquiryContext, type EnquiryPaymentOption } from "./enquiry-modal";
import HomepagePromotionCard from "./homepage-promotion-card";

interface HomepagePromotionProps {
  promotion: Promotion | null;
  packages: { id: string; name: string }[];
  prices: EnquiryPaymentOption[];
  attribution?: EnquiryAttribution;
}

export default function HomepagePromotion({
  promotion,
  packages,
  prices,
  attribution,
}: Readonly<HomepagePromotionProps>) {
  const [context, setContext] = useState<Extract<EnquiryContext, { type: "promotion" }> | null>(null);

  if (!promotion) return null;

  return (
    <>
      <HomepagePromotionCard
        promotion={promotion}
        attribution={attribution}
        onEnquireClick={(offer) => setContext({ type: "promotion", promotion: offer })}
      />
      {context && (
        <EnquiryModal
          open
          onClose={() => setContext(null)}
          context={context}
          packageName={packages.find((pkg) => pkg.id === context.promotion.relatedPackage)?.name}
          prices={prices}
          attribution={attribution}
        />
      )}
    </>
  );
}
