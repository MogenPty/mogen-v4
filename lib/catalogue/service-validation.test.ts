import { describe, expect, it } from "vitest";
import { isPublishedServiceCatalogue } from "./service-validation";

const validCatalogue = {
  serviceSlug: "seo",
  status: "published",
  pricing: [{
    name: "Ignition",
    packageId: "ignition",
    price: "R8,500",
    cadence: "/ month",
    features: ["Technical SEO"],
  }],
  addons: [{
    name: "Extra location",
    price: "R2,500 / mo",
    description: "SEO support for another location.",
  }],
};

describe("published service catalogue validation", () => {
  it("accepts complete database packages and add-ons", () => {
    expect(isPublishedServiceCatalogue(validCatalogue)).toBe(true);
  });

  it.each([
    { ...validCatalogue, status: "draft" },
    { ...validCatalogue, pricing: [] },
    { ...validCatalogue, pricing: [{ ...validCatalogue.pricing[0], price: " " }] },
    { ...validCatalogue, pricing: [{ ...validCatalogue.pricing[0], features: [""] }] },
    { ...validCatalogue, addons: [{ ...validCatalogue.addons[0], description: "" }] },
    { ...validCatalogue, addons: null },
    null,
  ])("rejects unpublished or incomplete database data", (catalogue) => {
    expect(isPublishedServiceCatalogue(catalogue)).toBe(false);
  });
});
