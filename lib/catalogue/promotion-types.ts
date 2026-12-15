export type PromotionStatus = "draft" | "scheduled" | "active" | "expired" | "archived";

export interface PromotionImage { src: string; alt: string; caption?: string }
export interface PromotionCta { label: string; href: string }
export interface PromotionStep { title: string; description: string }
export interface PromotionFaq { q: string; a: string }

export interface PromotionPricePoint {
  label: string;
  regular: string;
  promotional?: string;
  cadence?: string;
  featured?: boolean;
  note?: string;
  discountSummary?: string;
  priceOptionId?: string;
  appliesTo?: "recurring" | "setup" | "project";
}

export interface Promotion {
  id: string;
  slug: string;
  source?: "database";
  targetPriceOptionId?: string;
  targetPriceOptionIds?: string[];
  name: string;
  shortDescription: string;
  description: string;
  status: PromotionStatus;
  startDate?: string;
  endDate?: string;
  startsAt?: string;
  endsAt?: string;
  isFeatured: boolean;
  sortOrder: number;
  pricing: PromotionPricePoint[];
  eligibility: string[];
  terms: string[];
  images: PromotionImage[];
  cta: PromotionCta;
  relatedService?: string;
  relatedPackage?: string;
  maximumCustomers?: number;
  promoDurationMonths?: number;
  included?: string[];
  howItWorks?: PromotionStep[];
  faqs?: PromotionFaq[];
  billingNote?: string;
  savingsCallout?: string;
}
