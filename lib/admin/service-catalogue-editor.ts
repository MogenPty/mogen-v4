import { z } from "zod";

const pricingItem = z.object({
  name: z.string().trim().min(1).max(120),
  packageId: z.string().trim().min(1).max(120).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  price: z.string().trim().min(1).max(120),
  cadence: z.string().trim().min(1).max(80),
  featured: z.boolean().optional(),
  features: z.array(z.string().trim().min(1).max(300)).max(50),
});

const addonItem = z.object({
  name: z.string().trim().min(1).max(120),
  price: z.string().trim().min(1).max(120),
  description: z.string().trim().min(1).max(500),
});

const editorSchema = z.object({
  serviceSlug: z.enum(["seo", "digital-marketing", "business-documentation"]),
  status: z.enum(["draft", "published", "retired"]),
  pricing: z.array(pricingItem).min(1).max(30),
  addons: z.array(addonItem).max(30),
}).superRefine((value, ctx) => {
  const ids = value.pricing.map((item) => item.packageId);
  if (new Set(ids).size !== ids.length) {
    ctx.addIssue({ code: "custom", path: ["pricing"], message: "Package identifiers must be unique." });
  }
});

function parseJsonField(data: FormData, key: "pricing" | "addons"): unknown {
  try {
    return JSON.parse(String(data.get(key) ?? ""));
  } catch {
    throw new Error(`${key === "pricing" ? "Package pricing" : "Add-ons"} must be valid JSON.`);
  }
}

export function parseServiceCatalogueForm(data: FormData) {
  return editorSchema.parse({
    serviceSlug: data.get("serviceSlug"),
    status: data.get("status"),
    pricing: parseJsonField(data, "pricing"),
    addons: parseJsonField(data, "addons"),
  });
}
