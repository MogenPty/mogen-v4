# TASK-001-01 — Audit Canonical Package Facts

- **Story:** US-001
- **Status:** In Progress
- **Owner/estimate:** TBD
- **Audit date:** 2026-12-11

## Scope and method

Repository source and delivery-document audit. The product owner supplied production/runtime confirmations and decisions below. No production database, environment secret, or deployed page was independently inspected in this task.

## Product-owner confirmations

1. Current production website prices come from the database and were deployed after confirmation and verification.
2. The homepage did not pull promotions in as expected; investigate this as a likely rendering/data-flow defect.
3. Promotion terms should derive date wording from the database rather than hard-coded copy, particularly after extending an offer.
4. Remove static pricing/promotion fallbacks. If the database is temporarily unavailable, use valid cache behavior rather than serving obsolete prices.
5. Finalize package scope and commercial terms together with prices during the offering review.
6. Pricing and package clarity may need another review for visitor comprehension and conversion.

## Source-of-truth findings

| Data                                | Intended authority                                 | Repository finding                                                                                                                                                                                                                                               |
| ----------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package identifiers/names           | `data/packages.ts` registry                        | Resolution-only registry; explicitly not authority for published offers.                                                                                                                                                                                         |
| Public website package scope/prices | Neon database catalogue                            | Web packages/prices and the SEO, Digital Marketing, and Business Documentation catalogues are read from Neon. Missing or unknown `MOGEN_CATALOGUE_SOURCE` values resolve to database.                                                     |
| Homepage promotion                  | Database promotion catalogue                       | `app/(public)/page.tsx` loads promotions through `loadFeaturedPromotion()`; there is no static campaign fallback.                                                                 |
| Promotion details and dates         | Database campaign record and structured projection | `lib/catalogue/promotions-server.ts` projects published database campaign rows and their linked public prices.                                                                  |
| Legacy package/promotion copy       | None; removed from public runtime                  | Static service price arrays and static promotion data were removed. Editorial service descriptions remain in `data/services.ts`; price and promotion content comes from Neon.                                              |
| Database readiness                  | Confirmed production publication per owner         | Earlier docs describe development verification and a staged launch, but are stale relative to owner's latest confirmation. Update those records when implementation work addresses this task; do not infer current production settings from old notes.           |

## Confirmed repository discrepancies

1. **Homepage promotion rendering:** Homepage fetches a featured promotion from the catalogue service, but the reported live homepage did not show it. Need to trace the data projection through `HomepageOffers` and any status/feature filtering. This is a user-confirmed production symptom, not yet a confirmed code root cause.
2. **Static Seed promotion date mismatch:** This historic inconsistency was in the retired static campaign data. Current public promotion content and dates are projected from Neon.
3. **Static Sprout campaign:** Static data advertises R299/month promo vs R399/month normal rate, plus R900 setup. It must not act as fallback after migration to database authority.
4. **Legacy service fallback:** `data/services.ts` retains Seed R199, Sprout R399 + R1,200 setup, Vegetative R1,500 + R2,000 setup and claims (including unlimited pages/e-commerce/booking) that conflict with database catalogue offerings. Remove the stale public fallback path/data.
5. **Package approval scope:** Historical proposal says Seedling–Flowering pricing figures were entered for development draft review and that scope/commercial/legal terms needed final approval. Product owner confirms these must be finalized in the offering review.

## Required follow-up work

- [ ] Trace why the database featured promotion is absent on the production homepage; inspect filtering, projection, cache/revalidation, and component rendering without changing production data.
- [ ] Confirm expected homepage promotion placement and eligibility/status rules from the promotion record.
- [ ] Define cache-first behavior for catalogue outages and verify stale-cache bounds; do not silently fall through to static legacy pricing.
- [ ] Remove or isolate obsolete static pricing/promotion fallback data and ensure pages fail safely if neither live data nor valid cache is available.
- [ ] Make public promotion dates/terms render from structured database dates and terms, with no conflicting hard-coded end date.
- [ ] Conduct package and pricing review covering price, fit, deliverables, exclusions, hosting, email/storage, maintenance, payment start, minimum term, cancellation/renewal, support, ownership, VAT/legal wording, and capacity/cost viability.
- [ ] Compare homepage, service, location, promotion, and contact surfaces against the approved database catalogue after fixes.
- [ ] Record evidence and date of verification; keep public price changes gated by explicit owner approval.

## Completion assessment

**In Progress.** Repository source tracing is complete and production/database authority is confirmed by the product owner. The remaining work is to identify the homepage promotion defect, define and implement cache-only outage behavior, remove stale static fallback data, make promotion dates data-driven, and complete package commercial review. No public copy, prices, database records, or environment variables were changed during this audit.

### Development database price synchronization — 2026-12-14

Synchronized the development Neon branch `mogen-packages-dev` (`br-damp-wave-b9doky2i`) to the production approved web pricing model: monthly amounts unchanged; managed annual and self-hosted totals equal 12 × monthly; zero setup fees; 12-month managed initial terms; self-hosted split 50/50. The 16 price rows were verified. Added the missing `service_catalogue` table and populated SEO, Digital Marketing, and Business Documentation packages and add-ons (3 package and 4 add-on entries per service). Production was not changed. This database sync does not complete the broader audit task.

### Homepage featured-promotion investigation — 2026-12-11

**Confirmed production symptom:** product owner reports that the homepage promotion is not displayed.

**Code path verified:** `app/(public)/page.tsx` calls `loadFeaturedPromotion()` and passes the result to `HomepageOffers`, `Hero`, `Nav`, and the footer. `HomepageOffers` renders `HomepagePromotionCard` whenever the promotion is defined. Thus the conditional component wiring itself does not explain an absent campaign; either the loader returns no promotion or the deployed route is not using this code/configuration.

**Production database read-only inspection:** Neon project `snowy-butterfly-49243995`, production branch `br-little-queen-b9k2mvfa`. It contains two active campaigns:

| Slug | Featured | Active | Public target rows | Projection result |
|---|---:|---:|---:|---|
| `5-page-website-with-seedling-package` | Yes | Yes | 5 | Expected to project; one target joins `seedling-once-off`, whose stored `billing_mode` is `managed_annual`. Other targets are valid and published. |
| `mogen-sprout-website` | No | Yes | 3 | Not selected for homepage while the featured Seedling campaign projects. |

`projectPromotion()` filters out invalid target rows individually; it does not reject the whole campaign when one target is invalid. The remaining Seedling monthly, setup, and self-hosted rows are published ZAR price options with valid discounts, so inspection does **not** support the earlier hypothesis that the inconsistent annual row alone suppresses the entire Seedling promotion.

**Remaining likely failure points:** `loadFeaturedPromotion()` currently calls `loadActivePromotions()`, which fetches `getAllPublicWebPromotionRows()` and all targets/prices, projects campaigns, then filters to `status === "active"` and selects the first `isFeatured`. The production record appears eligible and should project from the inspected data. Need reproduce the pure projection using a sanitized fixture matching production, inspect deployed app environment/build and caches, and compare production HTML with the loader output. Do not change production campaign data based on this finding.

**Potential correctness issue (not yet confirmed as the cause):** `date()` in `lib/catalogue/promotion-projection.ts` formats database timestamps with UTC `toISOString().slice(0, 10)`. Public campaign dates are Johannesburg-local calendar dates; a campaign starting at local midnight can be rendered as the prior UTC date. The Seedling campaign starts at `2026-10-31T22:00:00Z` (local midnight on 1 November), and the homepage component invokes `getEffectiveStatus()` on projected data. Compare exact `startsAt` logic and rendered state while reproducing; if the helper transitions it to scheduled due to the prior-date representation, the featured card's “Active Offer” label/CTA can differ from the server status. This still requires evidence before attributing the missing section to it.

**Database detail requiring later cleanup:** the campaign target references `seedling-once-off` while its database billing mode is `managed_annual`; this appears to be a labeling/data integrity mismatch. One row's target is currently ignored by the projection's recurring discount guard. Record for package/campaign review; do not repair production data in this investigation.

**Status:** Root cause not yet established. Loader path, homepage conditional render, and production campaign records were checked. Follow-up is to reproduce against sanitized production-shaped inputs and verify the actual deployed response/caching before proposing a code fix.

### Legacy fallback removal — 2026-12-11

Removed static promotion fallback behavior from the public promotion loaders. When database catalogue mode is off, promotion loaders now return no public campaigns, and static campaign slugs are no longer generated. The service page no longer renders the legacy static website pricing/add-on questionnaire path when the database catalogue is unavailable. The contact page omits static website packages, enquiry-context resolution drops static website package selections, and the contact API rejects stale website package/price/promotion submissions while database catalogue mode is off. Generic website service enquiries remain available.

This prevents obsolete prices and offers from being presented as current. At the time of this fallback-removal change, cache-backed outage behavior had not yet been configured; see the following shared-cache section for the current implementation and verification limits. Current production pricing data was not modified. Exact customer-facing terms and prices remain subject to the commercial review and explicit approval.

### Shared catalogue cache — 2026-12-11

Public package rows, public price candidates, and promotion rows/targets now use Next.js's persistent data cache rather than a local JSON file. The default refresh interval is 86,400 seconds and can be changed with `MOGEN_WEB_CATALOGUE_CACHE_SECONDS`. Public loaders catch a cache miss/read failure and return an unavailable state instead of stale static prices. Admin catalogue mutations expire all three cache tags after the database write succeeds, then revalidate affected paths. Enquiry page data is read from the shared cache; the final contact POST still checks package, price, and promotion eligibility against the live database and returns a friendly retry response if that check is unavailable.

The cache refreshes on demand after its time window; no separate cron job was added. A file-based JSON cache was avoided because local files are not a reliable shared cache across server instances or deployments. The local preview confirmed cached date serialization and a successful service-page response; multi-instance cache persistence and database-outage recovery still need verification in a production-like environment.

## References

- `data/packages.ts`
- `data/services.ts`
- `data/promotions.ts`
- `lib/catalogue/server.ts`
- `lib/catalogue/promotions-server.ts`
- `app/(public)/page.tsx`
- `components/mogen/homepage-offers.tsx`
- `app/(public)/services/[slug]/page.tsx`
- `app/(public)/locations/[slug]/page.tsx`
- `app/(public)/promotions/page.tsx`
- `app/(public)/promotions/[slug]/page.tsx`
- `docs/growth/web-pricing-public-launch-checklist.md` (historical; stale regarding production launch status)
- `docs/growth/website-pricing-proposal-2026-11.md`
