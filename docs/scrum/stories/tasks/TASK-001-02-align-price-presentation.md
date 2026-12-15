# TASK-001-02 — Align Public Price Presentation
- **Story:** US-001 · **Status:** In Progress · **Owner/estimate:** TBD
## Checklist
- [x] Implement approved corrections using the canonical data source.
- [x] Present complete price and commitment information beside the relevant package.
- [ ] Ensure promotion copy and destination identify the same offer and current terms.
- [ ] Review mobile, keyboard, and direct-entry paths.
## Done when
Relevant pages show verified, consistent package information and no interaction hides essential price/term facts.

## Approved commercial model — 2026-12-11

- Keep managed monthly prices: Sprout R199, Seedling R449, Vegetative R799, Budding R1,199, Flowering R1,799.
- Managed Annual is paid upfront at exactly 12 times the monthly rate; no annual discount.
- Self-Hosted is once-off at the same 12-times-monthly total and is paid 50% before work starts, 50% on delivery.
- No setup fee. Managed Monthly and Managed Annual have an initial fixed 12-month term.
- A domain allowance up to R150 per year is complementary; a free or customer-provided domain does not reduce the price. Any amount over R150 is quoted separately.
- After month 12, support and maintenance packages and provider-based web/email hosting prices will be finalised separately.

| Package | Managed Monthly | Managed Annual upfront | Self-Hosted once-off |
|---|---:|---:|---:|
| Sprout | R199/month | R2,388 | R2,388 |
| Seedling | R449/month | R5,388 | R5,388 |
| Vegetative | R799/month | R9,588 | R9,588 |
| Budding | R1,199/month | R14,388 | R14,388 |
| Flowering | R1,799/month | R21,588 | R21,588 |

## Deferred next-time feature

Create a quotation builder with visitor-selected website storage, number of mail users, and mailbox size. Use maintained Zoho price data (investigate live pricing/API availability) and provider-based hosting prices; model current Vercel usage and possible Cloudflare migration. Keep this feature out of the current release.

## Production data update

On 2026-12-11, production was updated from the superseded setup-fee ladder to the approved model above: monthly prices unchanged; annual and self-hosted amounts equal 12 × monthly; no setup fee; managed plans use a 12-month initial term; self-hosted is split 50/50. The public pricing and homepage refresh shipped in production deployment `17f4d1c` on 2026-12-13. A live homepage review on 2026-12-14 found a stale Seedling promotion card (R300/month) despite the production database having no active promotions. Keep this task In Progress until the promotion display and mobile/keyboard review are corrected and verified.
