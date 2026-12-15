# Mogen Web Development pricing / acquisition funnel launch checklist

> **Current state (2026-12-13):** This checklist describes the earlier opt-in cutover. Public pricing and promotions now use Neon by default and have no static fallback. `MOGEN_CATALOGUE_SOURCE` is the current variable; unset or unknown values resolve to `database`.

**Status: Production price rows verified; conflicting database discount campaigns archived 13 December 2026. Updated catalogue copy is ready for production deployment.**

> **Commercial update — 13 December 2026:** The owner has authorised production prices with no setup fee; Managed Annual and Self-Hosted each equal 12 × Managed Monthly; Managed plans have a 12-month initial term. Managed includes web hosting, email hosting, support and maintenance during that first year at no extra charge. Self-Hosted is 50% upfront and 50% on delivery, with one month of maintenance and three months of support; the customer arranges hosting and email. Do not show monetary provider “worth” values. Post-term monthly managed pricing and detailed support/maintenance packages are deferred for later approval.

## Offer ladder

| Package    | Managed Monthly (12 months) | Managed Annual (upfront) | Self-Hosted (once-off) | Setup |
| ---------- | --------------------------: | -----------------------: | ---------------------: | ----: |
| Seed       |                           — |                        — |                      — |    R0 |
| Sprout     |                  R199/month |                   R2,388 |                 R2,388 |    R0 |
| Seedling   |                  R449/month |                   R5,388 |                 R5,388 |    R0 |
| Vegetative |                  R799/month |                   R9,588 |                 R9,588 |    R0 |
| Budding    |                R1,199/month |                  R14,388 |                R14,388 |    R0 |
| Flowering  |                R1,799/month |                  R21,588 |                R21,588 |    R0 |
| Ripening   |                       Quote |                    Quote |                  Quote |    R0 |

Managed Annual and Self-Hosted both equal 12 monthly payments. Self-Hosted is paid 50% upfront and 50% on delivery. Managed includes web hosting, email hosting, support and maintenance during its initial 12-month term; self-hosted includes one month of maintenance and three months of support. A complementary domain allowance up to R150/year is included with managed service; no price reduction applies for a free or customer-supplied domain. Amounts above R150 are separately quoted. No monetary “worth” amounts are displayed.

Seed's R499 is once-off GBP + WhatsApp setup, not a self-hosted website option. Monthly/annual are recurring. Location recommendations: Maboloka=Sprout, Soshanguve=Vegetative, Centurion=Flowering.

## Implemented on feature branch

- Web Development service already uses published DB prices, billing selector and contact CTA.
- Location cards now show published monthly price and managed setup fee, and carry selected priceOption into /contact.
- Seed one-time price is visible in Web Development catalogue and location callouts.
- Pricing directory now links prominently to Web Development prices and assessment.
- Manual publication switch: drizzle/0009_publish_web_catalogue_AFTER_APPROVAL.sql. It does NOT run automatically.

## Launch blockers / checks

1. Confirm production has reviewed schema, 7 packages, 3 location offers and the 16 priced options. Migrate after review; NEVER point production to the development branch mogen-packages-dev.
2. Verify all the features and exclusions in seeded data. Flowering currently promises a scoped commerce/booking/workflow foundation; Vegetative mentions scoped CMS. Either define the exact included boundaries or edit this copy before publishing. E-commerce, booking engines and bespoke workflows must not be unconditionally promised at fixed prices.
3. Confirm domain, email, maintenance and storage allowances for Seedling through Flowering. Agreed Sive-host cap is 15 GB maximum combined files+mail for standard tiers; it is not automatically an allowance for every tier. Paid upgrades are separate.
4. Review exact setup charges, deposits, subscriptions, cancellation, renewal, support, legal supplier identity and VAT wording before publication.
5. The two conflicting active database discount campaigns were archived on 13 December 2026. The database-backed public routes exclude archived campaigns and do not fall back to static promotions. Legacy static promotion definitions are not authoritative and must not be exposed by public routes.
6. Enable MOGEN_WEB_CATALOGUE_SOURCE=database only after pointing production DATABASE_URL at the correct reviewed production Neon database.
7. Exercise /pricing, /services/web-development#pricing, /locations/maboloka, /locations/soshanguve, /locations/centurion and /contact?service=web-development&package=sprout&priceOption=sprout-managed-monthly.
8. Submit a real test enquiry with Turnstile; verify the package and price option in the outgoing email. Confirm mobile layout, analytics and operational inbox.
9. Run pnpm typecheck, pnpm build, pnpm exec vitest run lib/catalogue/commercial.test.ts, and contact/regression tests. These checks have NOT been executed on this feature branch by the assistant.
10. After explicit final approval: take backups, apply manual publication switch on production only, confirm 7 published packages and 16 published prices, then deploy and monitor.

## Funnel

Homepage/location/local SEO -> Web Development pricing -> billing choice -> package-aware contact -> Turnstile -> email -> human follow-up -> quotation / signed agreement / deposit.
Cloudflare pilot is explicitly deferred. Customer acquisition and public website conversion take priority.

## Funnel implementation update — 10 November 2026

- `components/mogen/web-catalogue-finder.tsx` now shows the published Managed Monthly starting price for every recommended fixed-price package, the associated managed setup fee, and a deep link into /contact carrying the validated priceOption identifier. Seed uses its Once-Off price; Ripening stays quotation-only.
- `app/page.tsx` and `components/mogen/service-detail.tsx` pass validated published price choices into the finder, with UTM attribution from the homepage/service page.
- Existing `data/promotions.ts` _already expires_ all static web-development promotions when `MOGEN_WEB_CATALOGUE_SOURCE=database`. Historical promotion-detail pages can still display old prices labelled expired; check search engines/indexing and decide whether to redirect or noindex them. Do not show a stale promotion as currently available.
- As confirmed by the user, migration 0009 has been applied to `mogen-packages-dev`, and `scripts/verify-web-pricing-published.mjs` PASSED: 7 published development packages and 16 published development price options. This is not a production launch.
- The legacy `data/services.ts` still contains older Seed/Sprout/Vegetative pricing as a _fallback_ when database mode is disabled. Keep the flag enabled in the **development preview environment** while testing, and do not change live production until a production DB has been prepared and verified.
- The developer must still run `pnpm typecheck`, `pnpm build`, and the targeted catalogue/contact regression tests for this new React wiring. No local tests were executed by the assistant. Vercel build/check status was pending at the time of the commit.

### Immediate QA sequence on local development branch

1. In `.env`, verify `DATABASE_URL` targets `mogen-packages-dev` and add `MOGEN_WEB_CATALOGUE_SOURCE=database` (server-only). Do not send secrets to chat or commit the .env.
2. Run `pnpm typecheck && pnpm build`; `pnpm exec vitest run lib/catalogue/commercial.test.ts lib/catalogue/recommendation.test.ts lib/catalogue/location-offer.test.ts lib/contact/catalogue-mail.test.ts`.
3. Start site and test home finder: first website should show Sprout R199/month; clicking CTA should open /contact with Sprout and `sprout-managed-monthly` populated.
4. Validate /services/web-development#pricing for payment switching; select annual/self-hosted and verify the selected option arrives in contact.
5. Validate location cards: Maboloka Sprout R199/month; Soshanguve Vegetative R799/month + R1,999 setup; Centurion Flowering R1,799/month + R4,999 setup. Seed displays R499 once-off.
6. Verify /promotions shows no currently active Seed/Sprout legacy web development offers; /promotions/mogen-sprout-first-100 must say expired.
7. Submit a test enquiry using configured Turnstile and verify incoming email includes correct package/mode. Check spam, errors and accessibility.
8. Complete commercial scope/legal/hosting and promotional archive review BEFORE copying migrations to production and enabling production flag.

## Funnel UX fixes — 11 November 2026

User-requested fixes on development code only:

1. **Location cards:** each published fixed-price Web Development package now offers a Managed Monthly / Managed Annually / Self-Hosted selector, shows the selected amount, applicable setup fee, and passes the selected `priceOption` in the contact link. Ripening stays custom quote; Seed retains Once-Off.
2. **Contact page:** server passes only published and date-valid catalogue options to the client. A Payment type dropdown appears only for a Web Development package with published options, lets the visitor change the initial selection, and remembers the selected option while switching Web Development -> SEO -> Web Development.
3. **Homepage / Web Development website assessment:** restore detailed lead profiling (existing website state/address, industry, location, objectives, size, requested features, managed/self-hosted preference) and contact capture (name, email, phone/WhatsApp, business). Results submit to the existing Turnstile-protected `/api/contact` route with an itemised requirement summary, UTM attribution and the server-validated published package/priceOption; no extra unprotected API route.
4. **Assessment accent:** `WebCatalogueFinder` defaults to `accent="catalyst"`; override with `accent="ink"` or `accent="secondary"` at other call sites. This is a component colour token, not a change to the site-wide theme.

The recommendation helper in `lib/catalogue/assessment.ts` maps size/features to the currently published seven-stage catalogue. It does not promise booking/ecommerce/custom apps within a fixed price: all displayed quotes require scope confirmation.

### Local QA

```powershell
git pull --ff-only origin feat/neon-drizzle-web-catalogue
node --env-file=.env scripts/verify-web-pricing-published.mjs
pnpm exec vitest run lib/catalogue/assessment.test.ts lib/catalogue/commercial.test.ts lib/contact/package-selection.test.ts lib/contact/catalogue-mail.test.ts
pnpm typecheck
pnpm build
pnpm dev
```

Manually validate:

- Location billing selectors on `/locations/maboloka`, `/locations/soshanguve`, `/locations/centurion`. Select annual/self-hosted and confirm the contact payment choice is preselected.
- On `/contact`, switch Web Development to SEO and back: both package and payment type must return. Change package: payment list should update; remove package: payment selector should hide. For Seed: Once-Off only; Ripening: no fixed payment selector.
- Home `#assessment`: step through existing website, goals, features, payment preference and contact fields; verify submitted test email contains all responses and correct package/price option.
- Test mobile and dark-mode component colours. If using a different accent, pass `accent="ink"` or `accent="secondary"` to `WebCatalogueFinder`.
- Verify Turnstile (site key plus expected action and hostname) and real test email delivery; no customer data should be submitted to development without informed consent.
- **Do not migrate or change the production DB** yet. As of this commit, automated typecheck/build and live interactive tests have not been executed by the assistant; await developer results.
