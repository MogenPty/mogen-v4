# Mogen seven-package website pricing proposal — November 2026

STATUS: **November proposal archived; use the owner-approved production schedule below.** All values in ZAR; no VAT added under the current supplier registration status.

> **Approved commercial decision — 13 December 2026:** No setup fees; 12-month managed term; monthly amounts remain unchanged; Managed Annual and Self-Hosted are each 12 × the monthly amount. Managed service includes web hosting, email hosting, support and maintenance during the first 12 months at no extra charge. Self-Hosted includes one month of maintenance and three months of support, while the customer arranges hosting and email. Do not publish provider “worth” values. Monthly managed pricing after month 12 and detailed support/maintenance package scope remain for a later review.

| Package    | Scope                                             | Managed Monthly | Managed Annual (12 months upfront) | Self-Hosted once-off | Setup fee |
| ---------- | ------------------------------------------------- | --------------: | ---------------------------------: | -------------------: | --------: |
| Seed       | GBP + WhatsApp Business, no website; one-off only |               — |                                  — |                    — |        R0 |
| Sprout     | One landing page, up to 5 sections                |      R199/month |                     R2,388 upfront |               R2,388 |        R0 |
| Seedling   | Up to 5 pages                                     |      R449/month |                     R5,388 upfront |               R5,388 |        R0 |
| Vegetative | Up to 10 pages                                    |      R799/month |                     R9,588 upfront |               R9,588 |        R0 |
| Budding    | Up to 15 pages                                    |    R1,199/month |                    R14,388 upfront |              R14,388 |        R0 |
| Flowering  | Up to 25 pages                                    |    R1,799/month |                    R21,588 upfront |              R21,588 |        R0 |
| Ripening   | Custom-scoped                                     |           Quote |                              Quote |                Quote |     Quote |

Managed Annual equals 12 monthly payments upfront. Managed Monthly and Managed Annual have an initial 12-month term. Self-Hosted equals 12 monthly payments once-off, with 50% due before work and 50% on delivery. Seed remains a separate R499 once-off GBP and WhatsApp service, not a website package.

Domain allowance: up to R150 per year is complementary. If a customer uses a free or customer-supplied domain, there is no reduction in the package price. Domain costs above R150 are quoted as an extra and accepted before purchase.

**Package inclusions remain subject to scope review.** Tier-specific service limits, email counts, hosting allocation, maintenance units after the first 12 months, page definitions, complexity caps, SEO, warranty and detailed support limits still need approval. Do not advertise provider cost or “worth” amounts. Larger builds must not be sold at fixed prices without a documented page/template and functionality scope. All websites exclude bespoke apps, transactions, portals, high-cost integrations and ecommerce unless explicitly quoted. Optional features and storage upgrades are quoted separately.

## Sales positioning

- Maboloka: Sprout featured. Cards Sprout, Seedling, Vegetative, Need Larger?.
- Soshanguve: Vegetative featured. Cards Need Smaller?, Vegetative, Budding, Need Larger?.
- Centurion: Flowering featured. Cards Need Smaller?, Budding, Flowering, Ripening.
- Seed: separate callout in all three.
- Location determines recommendations, **not location-specific entitlement or hidden pricing**.

## Market checks (public advertised prices, verify before publication)

- Havealot Design Corp: landing R1,400; 5 pages R2,800; 10 pages R4,500; 15+ pages R7,500, once-off: https://www.designcorp.co.za/pricing
- Overflow Online: 1 page R2,499; 5 pages R6,999; 10 pages R10,999, first-year hosting: https://overflowonline.co.za/pricing/
- Clevex: about 6 pages R599/month or R5,500 once-off; 12 pages R899/month or R8,500 once-off: https://clevex.co.za/website-design-prices-south-africa
- WebproX: 5 pages R4,499; 15 pages R9,999 once-off with hosting conditions: https://www.webprox.co.za/
- eStart: 5 pages R9,500 and 10 pages R12,000 once-off: https://www.estart.co.za/web-design/
  The products are not like-for-like; VAT, themes, CMS, hosting, copywriting, contract duration and ownership vary widely.

## Financial / contractual risks before approval

- Six-month managed subscription revenue (before setup fee): Sprout R1,194; Seedling R2,694; Vegetative R4,794; Budding R7,194; Flowering R10,794. Most larger sites are unprofitable unless the extra setup fee and standardised delivery contain costs. Assess build hours and customer affordability.
- Annual subscriptions provide a discounted annual payment **every year**, not a first-year price; maintenance scope must be sustainable.
- Need service tier entitlements and limits plus POPIA/consumer contract review. Do not repeat Sprout's 1 GB/1 mailbox automatically in larger packages without agreement.
- The legacy Sprout and Seedling database discount campaigns were archived on 13 December 2026 because their prices and setup-fee terms no longer match the approved schedule. Do not reactivate without a fresh promotion approval.
- All offered prices and terms must respect the fact Mogen currently operates as a non-VAT-registered sole proprietorship; do not claim corporate status.

## Next steps

1. Confirm/modify proposed package prices and managed setup fees.
2. Lock tier-specific inclusions, hosting, mailboxes, maintenance, delivery scope and payment start conditions.
3. Create a separate additive **draft-only** SQL migration for approved values. Never overwrite the verified Sprout rows.
4. Verify in the Neon `mogen-packages-dev` branch and run typecheck/build and enquiry regression.
5. Prepare website pricing launch and migration from legacy promotions after explicit publication authorisation.

## Development draft entry — migration 0008

The user authorised placing the whole pricing ladder into the **Neon development** database on 9 November 2026. The migration `drizzle/0008_website_pricing_drafts.sql` includes **Seed R499**, all 12 Seedling–Flowering payment amounts and setup fees, and preflight checks for the three already-verified Sprout values. All 16 records remain `draft` and `Ripening` remains quote-only. Managed annual values recur at the same annual rate; no renewal override exists.

Run manually after `0006_sprout_remaining_draft_prices.sql` **only in Neon `mogen-packages-dev`** (not production). It runs atomically, fails on changed published/conflicting records, does not change Sprout's existing rows, and can be rerun without altering quoted prices. Confirm the correct branch in Neon Console before executing; do not use `drizzle-kit migrate` before a migration baseline is created.

Verify with:

```powershell
node --env-file=.env scripts/verify-web-pricing-drafts.mjs
node --env-file=.env scripts/verify-web-commercial.mjs
pnpm exec vitest run lib/catalogue/commercial.test.ts
pnpm typecheck
pnpm build
```

**Publication blockers remain:** exact hosting/email/maintenance limits, scope bounds and customer agreements for Seedling–Flowering, Seed's GBP and WhatsApp obligations, cancellation/renewal legal review, and VAT presentation. No changes to customer-facing routes or active promotions are permitted simply by applying this migration.
