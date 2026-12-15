# Product Requirements Document: Website Enquiry Conversion

- **Status:** Proposed
- **Product:** Mogen public website, website-service journey
- **Source:** [`../PLAN.md`](../PLAN.md)
- **Scope owner:** Mogen
- **Release/date:** Not set

## 1. Summary
Improve the public website so prospective clients can quickly determine whether Mogen can help, assess credibility, understand the relevant website package and its terms, and take a comfortable next step. Improve the ability to learn where visitors engage or abandon the enquiry path.

## 2. Problem
The qualitative review identified possible visitor friction: inconsistent or hard-to-compare pricing presentation, limited visible evidence of completed work, a high-commitment-feeling enquiry CTA, technical rather than buyer-centered messaging, many package choices, a relatively demanding enquiry form, and articles that may not guide readers to a relevant next step. The owner also reports a third-party analytics observation that approximately 98% of visitors exited on the same page they entered. Its source, definition, date range, and interpretation are not yet confirmed.

These are hypotheses and observations, not proof that any one issue causes lost enquiries. The first release must resolve clear presentation inconsistencies and provide measurement that supports later decisions.

## 3. Goals
- Make package scope, price, payment terms, and promotions understandable and consistent.
- Give visitors credible evidence of Mogen's web work without fabricating claims.
- Make an appropriate enquiry action obvious and low effort.
- Explain service value in language relevant to intended business customers.
- Give article entrants a relevant next step.
- Measure key steps from landing to contact with source and landing-page context where feasible.

## 4. Non-goals
- Repositioning all Mogen services or redesigning the entire site.
- Guaranteeing conversion growth, rankings, traffic, or commercial outcomes.
- Inventing testimonials, portfolio entries, outcomes, package prices, or terms.
- Replacing GA4/Search Console or implementing a full analytics platform absent an agreed need.
- Changing package economics or promotions without business approval.

## 5. Users and needs
- **Small-business owner evaluating a website:** wants fit, price, proof, and an easy way to ask before committing.
- **Article visitor with a related need:** wants a useful answer and a relevant next action without searching the whole site.
- **Mogen team responding to leads:** wants enough information to reply usefully and attribution that helps understand lead sources.

## 6. Product requirements
### PR-1 Offer clarity
For each public website package, show accurate name, intended fit, core inclusions/exclusions, price, setup fees, billing frequency, minimum term, and relevant hosting/support/ownership terms. Promotion terms and dates must be clear. Data-backed pricing remains traceable to its authoritative source.

### PR-2 Credible work evidence
Show approved, verifiable completed work with useful context. When real examples are unavailable, use explicitly labelled concepts. Do not publish client names, logos, results, or testimonials without evidence and permission.

### PR-3 Clear next action
Provide a consistent CTA on the website service journey, explain what happens after contact and the expected reply time, and offer a low-pressure path for visitors still deciding.

### PR-4 Buyer-centered explanation
Describe benefits for selected customer types and connect features to practical customer actions (calls, WhatsApp, bookings, enquiries) without unsupported promises.

### PR-5 Choice support
Help a visitor identify a suitable starting package and understand when a higher tier is appropriate. Do not obscure the full package range.

### PR-6 Low-effort contact
Collect only the information needed for an initial useful response; offer direct contact alternatives; show validation, submission success, and response expectations accessibly.

### PR-7 Article continuation
Relevant articles provide contextual links and a clear, relevant next step before or at the end of the content.

### PR-8 Measurement
Measure exposure and progress for key actions (content depth or equivalent engagement, CTA clicks, package interactions, form starts/errors/submissions, direct contact clicks). Preserve source/medium and landing-page context where feasible, respect consent/settings, and document event names and definitions.

## 7. Non-functional requirements
- Work on narrow mobile layouts and desktop; keyboard accessible and compatible with existing themes and design tokens.
- Avoid materially degrading performance, SEO metadata, indexability, or privacy practices.
- Respect existing architecture and database source-of-truth rules in `PRODUCT.md`.
- Analytics events must be useful, documented, privacy-conscious, and not collect message contents unnecessarily.

## 8. Success measures
Baselines and target values are TBD after confirming current analytics and collecting a reliable baseline. Candidate measures: package-detail reach, CTA click-through per landing-page visit, form-start-to-success rate, WhatsApp/email click rate, and qualified enquiries by landing page/source/device. Pair quantitative measures with enquiry feedback. Do not use bounce/exit rate alone as a success measure.

## 9. Assumptions and open questions
- Which customer segments and service areas should receive priority in examples and copy?
- Which project examples can be published, with client permission and working links?
- What is the canonical current package and promotion data, including complete terms?
- Which low-pressure offer can Mogen operationally fulfill, and at what capacity?
- What analytics tool produced the 98% observation; what event/report and period did it use?
- Which consent and retention rules apply to proposed event collection?
- What sprint length, team capacity, and release constraints should be used?

## 10. Risks and dependencies
- Pricing mismatch may originate in source data, projection, or presentation; verify source before editing copy.
- Portfolio work and testimonials depend on documented permission and accurate evidence.
- Form reduction depends on the lead-response workflow still capturing information needed to qualify later.
- Analytics implementation depends on current consent and tracking configuration.
- Conversion outcomes depend on traffic intent and volume; changes may need time and qualitative feedback.

## 11. Acceptance of this PRD
This PRD is ready for product-owner review, not implementation sign-off. Resolve high-impact open questions and agree measurable targets before committing stories to a sprint.
