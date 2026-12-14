import { describe, expect, it } from "vitest";
import { SERVICES } from "@/data/services";
import { PACKAGES } from "@/data/packages";
import { FakeMailProvider } from "@/lib/mail/fake-mail-provider";
import {
  buildContactMessage,
  resolveSubmissionPackage,
  submitContact,
} from "@/lib/contact/contact-service";
import {
  buildEnquiryHref,
  parseEnquiryContext,
  resolveEnquiryDetails,
  resolveEnquiryPackage,
} from "./enquiry";

const config = { from: "Mogen <info@mogen.co.za>", to: "info@mogen.co.za" };

function resolve(query: string) {
  return resolveEnquiryDetails(
    parseEnquiryContext(new URLSearchParams(query)),
  );
}

describe("package resolves its service (promotion → package → service)", () => {
  it.each([
    ["seed", "Web Development"],
    ["sprout", "Web Development"],
    ["seedling", "Web Development"],
    ["vegetative", "Web Development"],
    ["budding", "Web Development"],
    ["flowering", "Web Development"],
    ["ripening", "Web Development"],
    ["ignition", "SEO"],
    ["scale", "SEO"],
    ["dominance", "SEO"],
    ["starter", "Digital Marketing"],
    ["growth", "Digital Marketing"],
    ["dominate", "Digital Marketing"],
    ["essential", "Business Documentation"],
    ["standard", "Business Documentation"],
    ["complete", "Business Documentation"],
  ])("package=%s resolves service %s", (id, serviceName) => {
    const details = resolve(`package=${id}`);
    expect(details.package?.id).toBe(id);
    expect(details.packageName).toBe(resolveEnquiryPackage(id)?.name);
    expect(details.serviceName).toBe(serviceName);
    expect(details.promotion).toBeUndefined();
    expect(details.serviceAdjusted).toBe(false);
    expect(details.packageAdjusted).toBe(false);
  });

  it("registers exactly the 16 current package identifiers, each with one service", () => {
    expect(PACKAGES.map((p) => p.id)).toEqual([
      "seed",
      "sprout",
      "seedling",
      "vegetative",
      "budding",
      "flowering",
      "ripening",
      "ignition",
      "scale",
      "dominance",
      "starter",
      "growth",
      "dominate",
      "essential",
      "standard",
      "complete",
    ]);
    const serviceSlugs = new Set(SERVICES.map((s) => s.slug));
    for (const pkg of PACKAGES) {
      expect(serviceSlugs.has(pkg.serviceSlug)).toBe(true);
    }
  });

  it("returns undefined for unknown, empty or missing package ids", () => {
    expect(resolveEnquiryPackage("bogus")).toBeUndefined();
    expect(resolveEnquiryPackage("")).toBeUndefined();
    expect(resolveEnquiryPackage(undefined)).toBeUndefined();
  });

  it("ignores an unknown package but keeps a valid service", () => {
    const details = resolve("package=bogus&service=seo");
    expect(details.package).toBeUndefined();
    expect(details.packageName).toBeUndefined();
    expect(details.serviceName).toBe("SEO");
  });
});

describe("promotion context requires database validation", () => {
  it("does not resolve a legacy Sprout promotion from static data", () => {
    const details = resolve("promotion=mogen-sprout-first-100");
    expect(details.promotion).toBeUndefined();
    expect(details.package).toBeUndefined();
    expect(details.serviceName).toBeUndefined();
  });

  it("does not resolve a legacy Seed promotion from static data", () => {
    const details = resolve("promotion=mogen-seed-r99");
    expect(details.promotion).toBeUndefined();
    expect(details.package).toBeUndefined();
    expect(details.serviceName).toBeUndefined();
  });

  it("keeps a valid package when the URL also has an unverified promotion slug", () => {
    const details = resolve(
      "promotion=mogen-sprout-first-100&package=sprout&service=web-development",
    );
    expect(details.package?.id).toBe("sprout");
    expect(details.serviceName).toBe("Web Development");
    expect(details.packageAdjusted).toBe(false);
    expect(details.serviceAdjusted).toBe(false);
  });
});

describe("minimal enquiry URLs", () => {
  it("builds a package-only URL", () => {
    expect(buildEnquiryHref({ package: "sprout" })).toBe(
      "/contact?package=sprout",
    );
  });

  it("builds a promotion-only URL", () => {
    expect(buildEnquiryHref({ promotion: "mogen-sprout-first-100" })).toBe(
      "/contact?promotion=mogen-sprout-first-100",
    );
  });

  it("builds a service-only URL", () => {
    expect(buildEnquiryHref({ service: "seo" })).toBe("/contact?service=seo");
  });

  it("builds a generic URL", () => {
    expect(buildEnquiryHref({})).toBe("/contact");
  });

  it("carries package through existing search params", () => {
    const href = buildEnquiryHref({
      attribution: { utm_source: "whatsapp" },
      existingSearchParams: new URLSearchParams("package=ignition"),
    });
    const params = new URLSearchParams(href.split("?")[1]);
    expect(params.get("package")).toBe("ignition");
    expect(params.get("utm_source")).toBe("whatsapp");
  });
});

describe("contradictory context normalises safely", () => {
  it("ignores an unverified promotion and preserves a valid package", () => {
    const details = resolve(
      "promotion=mogen-sprout-first-100&package=ignition",
    );
    expect(details.package?.id).toBe("ignition");
    expect(details.serviceName).toBe("SEO");
    expect(details.packageAdjusted).toBe(false);
    expect(details.packageNotice).toBeUndefined();
  });

  it("package wins over a contradictory service", () => {
    const details = resolve("package=ignition&service=web-development");
    expect(details.package?.id).toBe("ignition");
    expect(details.serviceName).toBe("SEO");
    expect(details.serviceAdjusted).toBe(true);
    expect(details.serviceNotice).toContain("SEO");
  });

  it("keeps a valid package + service combination untouched", () => {
    const details = resolve("package=sprout&service=web-development");
    expect(details.package?.id).toBe("sprout");
    expect(details.serviceName).toBe("Web Development");
    expect(details.serviceAdjusted).toBe(false);
    expect(details.packageAdjusted).toBe(false);
  });
});

describe("attribution alongside inferred context", () => {
  const campaign = {
    utm_source: "whatsapp",
    utm_medium: "organic_social",
    utm_campaign: "sprout-launch-2026",
    utm_content: "whatsapp-status",
  };

  it("unverified promotion context does not affect attribution", () => {
    const href = buildEnquiryHref({
      promotion: "mogen-sprout-first-100",
      attribution: campaign,
    });
    const details = resolve(href.split("?")[1]);
    expect(details.package).toBeUndefined();
    expect(details.serviceName).toBeUndefined();
    expect(details.promotion).toBeUndefined();
    expect(details.attribution).toEqual(campaign);
  });

  it("package + attribution resolves the inferred service with UTMs", () => {
    const href = buildEnquiryHref({
      package: "ignition",
      attribution: campaign,
    });
    const details = resolve(href.split("?")[1]);
    expect(details.package?.id).toBe("ignition");
    expect(details.serviceName).toBe("SEO");
    expect(details.attribution).toEqual(campaign);
  });
});

describe("Other service with package context", () => {
  it("resolves service=other alone without a package", () => {
    const details = resolve("service=other");
    expect(details.serviceName).toBe("Other");
    expect(details.package).toBeUndefined();
  });

  it("lets a package CTA override a hand-crafted other service", () => {
    const details = resolve("service=other&package=sprout");
    expect(details.package?.id).toBe("sprout");
    expect(details.serviceName).toBe("Web Development");
    expect(details.serviceAdjusted).toBe(true);
  });
});

describe("package in enquiry submission", () => {
  const base = {
    name: "Test User",
    email: "visitor@example.com",
    phone: "",
    businessName: "",
    priceOption: "",
  promotion: "",
    otherServiceDetail: "",
    message: "We need a new website for our business.",
    companyWebsite: "",
    attribution: {},
  };

  it("includes the resolved package in the enquiry email", async () => {
    const fake = new FakeMailProvider();
    const result = await submitContact(
      { ...base, service: "Web Development", package: "sprout" },
      fake,
      config,
      { submittedAt: "2026-01-01T00:00:00.000Z" },
    );
    expect(result).toEqual({ ok: true });
    expect(fake.sent).toHaveLength(1);
    expect(fake.sent[0].text).toContain("Package: Sprout");
    expect(fake.sent[0].html).toContain("Package");
    expect(fake.sent[0].html).toContain("Sprout");
  });

  it("omits the package row when no package was resolved", () => {
    const msg = buildContactMessage(
      { ...base, service: "SEO", package: "" },
      config,
      "2026-01-01T00:00:00.000Z",
    );
    expect(msg.text).not.toContain("Package:");
    expect(msg.html).not.toContain("Package");
  });

  it("drops unknown package identifiers", () => {
    expect(
      resolveSubmissionPackage({ service: "SEO", package: "bogus" }),
    ).toBe("");
  });

  it("drops the package when the visitor corrected the service", () => {
    expect(
      resolveSubmissionPackage({ service: "SEO", package: "sprout" }),
    ).toBe("");
    expect(
      resolveSubmissionPackage({ service: "Web Development", package: "sprout" }),
    ).toBe("sprout");
  });

  it("always drops the package for Other", () => {
    expect(
      resolveSubmissionPackage({ service: "Other", package: "sprout" }),
    ).toBe("");
  });

  it("keeps Task 01 submission behaviour for package-less enquiries", async () => {
    const fake = new FakeMailProvider();
    const result = await submitContact(
      { ...base, service: "Web Development" },
      fake,
      config,
      { submittedAt: "2026-01-01T00:00:00.000Z" },
    );
    expect(result).toEqual({ ok: true });
    expect(fake.sent[0].text).toContain("Service: Web Development");
    expect(fake.sent[0].text).not.toContain("Package:");
  });
});

describe("service catalogue price boundary", () => {
  it("keeps every service package price out of static service metadata", () => {
    for (const service of SERVICES) {
      expect(Object.hasOwn(service, "pricing")).toBe(false);
      expect(Object.hasOwn(service, "addons")).toBe(false);
    }
  });
});
