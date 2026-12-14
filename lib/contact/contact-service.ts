import { z } from "zod";
import { getPackage } from "@/data/packages";
import { formatPromotionPrice } from "@/lib/catalogue/promotion-format";
import type { PromotionPricePoint } from "@/lib/catalogue/promotion-types";
import { SERVICES } from "@/data/services";
import type { MailProvider } from "@/lib/mail/mail-provider";
import type { MailResult, MailMessage as Message } from "@/lib/mail/mail-types";

/**
 * Single source of truth: service options flow from data/services.ts.
 * "Other" stays as a catch-all for enquiries outside the core services.
 */
function buildContactServices(): [string, ...string[]] {
  const names = [...SERVICES.map((s) => s.name), "Other"];
  // "Other" is always appended, so this is never empty.
  return names as [string, ...string[]];
}

export const CONTACT_SERVICES = buildContactServices();

export type ContactService = (typeof CONTACT_SERVICES)[number];

/**
 * Marketing attribution carried from enquiry URLs (see lib/enquiry).
 * Optional tracking metadata for the internal enquiry email — never part
 * of the visitor-facing message. Lenient by design: each invalid field
 * falls back individually (valid fields are preserved), malformed
 * attribution falls back to empty, and attribution never rejects an
 * enquiry.
 */
const utmField = z.string().trim().max(200).optional().catch(undefined);

const contactAttributionSchema = z
  .object({
    utm_source: utmField,
    utm_medium: utmField,
    utm_campaign: utmField,
    utm_content: utmField,
    utm_term: utmField,
    utm_id: utmField,
  })
  .optional()
  .default({})
  .catch({});

export const contactInputSchema = z
  .object({
    name: z.string().trim().min(2, "Name is required.").max(120),
    email: z.string().trim().email("A valid email is required.").max(254),
    phone: z.string().trim().max(40).optional().default(""),
    businessName: z.string().trim().max(160).optional().default(""),
    service: z.enum(CONTACT_SERVICES),
    /**
     * Resolved package identifier (`seed`, `sprout`, `vegetative`,
     * `ignition`) carried from the enquiry URL. Never typed by the
     * visitor — validated and normalised on submission (unknown values
     * dropped, dropped when the visitor corrected the service away from
     * the package's service, always dropped for `Other`).
     */
    package: z.string().trim().max(80).optional().default(""),
    priceOption: z.string().trim().max(120).optional().default(""),
    /** Promotion slug, verified on the API against active database campaigns. */
    promotion: z.string().trim().max(120).optional().default(""),
    /**
     * Free-text specification required only when service is "Other".
     * Never part of enquiry URLs — user-entered form data only.
     */
    otherServiceDetail: z.string().trim().max(200).optional().default(""),
    message: z
      .string()
      .trim()
      .min(10, "Please add a few details (min 10 characters).")
      .max(5000),
    // Honeypot — must stay empty. Checked server-side.
    companyWebsite: z.string().max(200).optional().default(""),
    // Marketing attribution (utm_*) sent by ContactForm as a nested object.
    attribution: contactAttributionSchema,
  })
  .superRefine((data, ctx) => {
    if (data.service === "Other" && !data.otherServiceDetail.trim()) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["otherServiceDetail"],
        message: "Please specify your service.",
      });
    }
  });

export type ContactInput = z.infer<typeof contactInputSchema>;

export interface ContactMailConfig {
  from: string;
  to: string | string[];
}

export interface ApprovedPromotionSnapshot {
  name: string;
  pricing: PromotionPricePoint[];
  startsAt?: string;
  endsAt?: string;
}

const BUSINESS_TIME_ZONE = "Africa/Johannesburg";

export function formatContactTimestamp(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-ZA", {
      timeZone: BUSINESS_TIME_ZONE,
      year: "numeric",
      month: "short",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(date).map(part => [part.type, part.value]),
  );
  return `${parts.day} ${parts.month} ${parts.year}, ${parts.hour}:${parts.minute}:${parts.second} SAST (UTC+02:00; ${date.toISOString()})`;
}

function promotionSnapshotEntries(snapshot?: ApprovedPromotionSnapshot): { label: string; value: string }[] {
  if (!snapshot) return [];
  const prices = snapshot.pricing.flatMap(line => {
    if (!line.promotional) return [];
    const label = line.appliesTo === "setup" ? "Promotional setup" : `Promotion price (${line.label})`;
    const promotional = formatPromotionPrice(line.promotional, line.cadence);
    const regular = formatPromotionPrice(line.regular, line.cadence);
    return [{ label, value: `${promotional} (normally ${regular})${line.note ? ` — ${line.note}` : ""}` }];
  });
  return [
    ...prices,
    { label: "Promotion status at submission", value: "Active — server validated" },
    ...(snapshot.startsAt ? [{ label: "Promotion starts", value: formatContactTimestamp(snapshot.startsAt) }] : []),
    ...(snapshot.endsAt ? [{ label: "Promotion ends", value: formatContactTimestamp(snapshot.endsAt) }] : []),
  ];
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/** Strip CR/LF to prevent header injection in subject / reply-to. */
function sanitizeHeader(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

const ATTRIBUTION_LABELS = {
  utm_source: "Source",
  utm_medium: "Medium",
  utm_campaign: "Campaign",
  utm_content: "Content",
  utm_term: "Term",
  utm_id: "Campaign ID",
} as const;

type AttributionKey = keyof typeof ATTRIBUTION_LABELS;

/**
 * Non-empty attribution entries for the internal enquiry email.
 * Kept separate from the visitor message — tracking metadata only.
 */
function attributionEntries(
  input: Pick<ContactInput, "attribution">,
): { label: string; value: string }[] {
  const attribution = input.attribution ?? {};
  return (Object.keys(ATTRIBUTION_LABELS) as AttributionKey[])
    .map((key) => ({
      label: ATTRIBUTION_LABELS[key],
      value: (attribution[key] ?? "").trim(),
    }))
    .filter((entry) => entry.value !== "");
}

export function buildContactSubject(
  input: Pick<ContactInput, "service">,
): string {
  if (input.service === "Other") return "New Mogen website enquiry";
  return `New Mogen enquiry — ${sanitizeHeader(input.service)}`;
}

/**
 * Normalise the submitted package against the central package registry.
 * Unknown identifiers are dropped; a package is also dropped when the
 * submitted service does not belong to the package's service (the visitor
 * corrected the preselected service — their correction wins) and always
 * for `Other`, which has no packages. Returns the package id or "".
 */
export function resolveSubmissionPackage(
  input: Pick<ContactInput, "service" | "package">,
): string {
  const pkg = getPackage(input.package);
  if (!pkg) return "";
  if (input.service === "Other") return "";
  const serviceEntry = SERVICES.find((s) => s.name === input.service);
  if (!serviceEntry || serviceEntry.slug !== pkg.serviceSlug) return "";
  return pkg.id;
}

export function buildContactText(
  input: ContactInput,
  submittedAt: string,
  approvedPackageName?: string,
  approvedPriceOptionLabel?: string,
  approvedPromotionName?: string,
  approvedPromotion?: ApprovedPromotionSnapshot,
): string {
  const attribution = attributionEntries(input).map(
    ({ label, value }) => `${label}: ${value}`,
  );
  const packageId = resolveSubmissionPackage(input);
  const packageName = packageId ? (approvedPackageName ?? getPackage(packageId)?.name ?? packageId) : "";
  const promotionName = approvedPromotion?.name ?? approvedPromotionName;
  const promotionSnapshot = promotionSnapshotEntries(approvedPromotion);
  const lines = [
    "New enquiry from mogen.co.za/contact",
    "",
    `Name: ${input.name}`,
    `Email: ${input.email}`,
    ...(input.phone ? [`Phone: ${input.phone}`] : []),
    ...(input.businessName ? [`Business: ${input.businessName}`] : []),
    `Service: ${input.service}`,
    ...(packageName ? [`Package: ${packageName}`] : []),
    ...(approvedPriceOptionLabel ? [`Payment option: ${approvedPriceOptionLabel}`] : []),
    ...(promotionName ? [`Promotion: ${promotionName}`] : []),
    ...promotionSnapshot.map(({ label, value }) => `${label}: ${value}`),
    ...(input.service === "Other" && input.otherServiceDetail
      ? [`Service detail: ${input.otherServiceDetail}`]
      : []),
    `Submitted: ${formatContactTimestamp(submittedAt)}`,
    ...(attribution.length > 0 ? ["", "Attribution:", ...attribution] : []),
    "",
    "Message:",
    input.message,
  ];
  return lines.join("\n");
}

export function buildContactHtml(
  input: ContactInput,
  submittedAt: string,
  approvedPackageName?: string,
  approvedPriceOptionLabel?: string,
  approvedPromotionName?: string,
  approvedPromotion?: ApprovedPromotionSnapshot,
): string {
  const row = (label: string, value: string) =>
    `<tr><td style="padding:4px 12px 4px 0;color:#666">${escapeHtml(label)}</td><td style="padding:4px 0">${escapeHtml(value)}</td></tr>`;
  const packageId = resolveSubmissionPackage(input);
  const packageName = packageId ? (approvedPackageName ?? getPackage(packageId)?.name ?? packageId) : "";
  const promotionName = approvedPromotion?.name ?? approvedPromotionName;
  const promotionRows = promotionSnapshotEntries(approvedPromotion)
    .map(({ label, value }) => row(label, value))
    .join("");
  const optional = [
    input.phone ? row("Phone", input.phone) : "",
    input.businessName ? row("Business", input.businessName) : "",
    input.service === "Other" && input.otherServiceDetail
      ? row("Service detail", input.otherServiceDetail)
      : "",
    packageName ? row("Package", packageName) : "",
    approvedPriceOptionLabel ? row("Payment option", approvedPriceOptionLabel) : "",
    promotionName ? row("Promotion", promotionName) : "",
    promotionRows,
  ].join("");
  const attributionRows = attributionEntries(input)
    .map(({ label, value }) => row(label, value))
    .join("");
  return `<div style="font-family:sans-serif;max-width:600px"><h2>New Mogen enquiry</h2><table><tbody>${row("Name", input.name)}${row("Email", input.email)}${optional}${row("Service", input.service)}${row("Submitted", formatContactTimestamp(submittedAt))}${attributionRows}</tbody></table><p style="color:#666">Message</p><p>${escapeHtml(input.message).replaceAll("\n", "<br>")}</p></div>`;
}

export function buildContactMessage(
  input: ContactInput,
  config: ContactMailConfig,
  submittedAt = new Date().toISOString(),
  approvedPackageName?: string,
  approvedPriceOptionLabel?: string,
  approvedPromotionName?: string,
  approvedPromotion?: ApprovedPromotionSnapshot,
): Message {
  return {
    from: config.from,
    to: config.to,
    subject: buildContactSubject(input),
    text: buildContactText(input, submittedAt, approvedPackageName, approvedPriceOptionLabel, approvedPromotionName, approvedPromotion),
    html: buildContactHtml(input, submittedAt, approvedPackageName, approvedPriceOptionLabel, approvedPromotionName, approvedPromotion),
    replyTo: sanitizeHeader(input.email),
  };
}

export type ContactSubmissionResult =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string> };

const SAFE_USER_ERROR =
  "Something went wrong sending your message. Please try again or email info@mogen.co.za.";

/**
 * Provider-independent submission. Depends only on MailProvider —
 * swapping Resend <-> Google SMTP requires no change here.
 */
export async function submitContact(
  rawInput: unknown,
  provider: MailProvider,
  config: ContactMailConfig,
  opts: { submittedAt?: string; approvedPackageName?: string; approvedPriceOptionLabel?: string; approvedPromotionName?: string; approvedPromotion?: ApprovedPromotionSnapshot } = {},
): Promise<ContactSubmissionResult> {
  const parsed = contactInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path.join(".") || "form";
      if (!fieldErrors[key]) fieldErrors[key] = issue.message;
    }
    return {
      ok: false,
      error: "Please check the highlighted fields.",
      fieldErrors,
    };
  }
  const input = parsed.data;

  // Honeypot: pretend success so bots learn nothing.
  if (input.companyWebsite) return { ok: true };

  // Recipient always comes from server config — never the client.
  if (
    !config.to ||
    (Array.isArray(config.to) && config.to.length === 0) ||
    !config.from
  ) {
    console.error("[contact] mail recipient/sender is not configured");
    return { ok: false, error: SAFE_USER_ERROR };
  }

  const message: Message = buildContactMessage(
    input,
    config,
    opts.submittedAt ?? new Date().toISOString(),
    opts.approvedPackageName,
    opts.approvedPriceOptionLabel,
    opts.approvedPromotionName,
    opts.approvedPromotion,
  );

  const result: MailResult = await provider.send(message);
  if (!result.success) {
    // Log diagnostics server-side without secrets; user gets a safe message.
    console.error(
      `[contact] provider "${provider.name}" failed: ${result.error.code}`,
    );
    return { ok: false, error: SAFE_USER_ERROR };
  }
  return { ok: true };
}

export function getContactMailConfig(
  env: NodeJS.ProcessEnv = process.env,
): ContactMailConfig {
  return {
    from: env.MAIL_FROM ?? "Mogen <info@mogen.co.za>",
    to: env.MAIL_TO ?? "info@mogen.co.za",
  };
}
