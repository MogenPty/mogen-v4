-- Published non-web service pricing and add-ons. Prices are display strings
-- because some are open-ended rates (for example, "From R4,900" or a fee
-- calculated as a percentage of ad spend).
BEGIN;

CREATE TABLE IF NOT EXISTS public.service_catalogue (
  service_slug text PRIMARY KEY,
  pricing jsonb NOT NULL DEFAULT '[]'::jsonb,
  addons jsonb NOT NULL DEFAULT '[]'::jsonb,
  status text NOT NULL DEFAULT 'published',
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT service_catalogue_status_check
    CHECK (status IN ('draft', 'published', 'retired'))
);

INSERT INTO public.service_catalogue (service_slug, pricing, addons, status)
VALUES
('seo',
 $json$[
   {"name":"Ignition","packageId":"ignition","price":"R8,500","cadence":"/ month","features":["Core 17 of 37 steps","Q1 Critical band","Q2 Reactive band","Local grid mapping (Pretoria)","Core Web Vitals remediation","Single-persona reporting"]},
   {"name":"Scale","packageId":"scale","price":"R16,500","cadence":"/ month","featured":true,"features":["All 37 steps across 4 bands","Triple-persona reporting","Q3 Strategic band","Schema & structured data","Competitor backlink work","Bi-weekly strategy review"]},
   {"name":"Dominance","packageId":"dominance","price":"R32,000","cadence":"/ month","features":["Aggressive remedy","Executive briefs","Backlink infiltration","Multi-location SEO","Dedicated strategist","Weekly reporting"]}
 ]$json$::jsonb,
 $json$[
   {"name":"Extra location","price":"R2,500 / mo","description":"Add another location to your local SEO."},
   {"name":"Landing page","price":"R2,900","description":"SEO-optimised landing page per service area."},
   {"name":"Content writing","price":"R650 / article","description":"SEO content written and optimised."},
   {"name":"Backlink audit","price":"R3,500","description":"Toxic link remediation and disavow."}
 ]$json$::jsonb,
 'published'),
('digital-marketing',
 $json$[
   {"name":"Starter","packageId":"starter","price":"R3,500","cadence":"/ month","features":["2 social posts / week","1 platform","Monthly report","Basic content plan","Community management"]},
   {"name":"Growth","packageId":"growth","price":"R7,500","cadence":"/ month","featured":true,"features":["4 posts / week","2 platforms","Paid ad management","1 email campaign","Monthly report","Strategy review"]},
   {"name":"Dominate","packageId":"dominate","price":"R15,000","cadence":"/ month","features":["Daily posting","3+ platforms","Full paid ad management","Content & email automation","Bi-weekly strategy","Dedicated manager"]}
 ]$json$::jsonb,
 $json$[
   {"name":"Extra platform","price":"R1,500 / mo","description":"Add another social platform to your plan."},
   {"name":"Influencer outreach","price":"R3,500","description":"Identify and brief local influencers."},
   {"name":"Landing page","price":"R2,900","description":"Conversion-focused landing page for a campaign."},
   {"name":"Extra ad spend mgmt","price":"15% of spend","description":"Management fee for additional ad budget."}
 ]$json$::jsonb,
 'published'),
('business-documentation',
 $json$[
   {"name":"Essential","packageId":"essential","price":"R1,900","cadence":"once-off","features":["Single document (up to 10 pages)","Professional formatting","2 revisions","Print-ready PDF","Editable source file","3-5 day delivery"]},
   {"name":"Standard","packageId":"standard","price":"R4,500","cadence":"once-off","featured":true,"features":["Up to 3 documents","Policies / procedures / forms","Consistent document system","Professional formatting","Unlimited revisions","1 week delivery"]},
   {"name":"Complete","packageId":"complete","price":"From R4,900","cadence":"once-off","features":["Document pack (from 4 documents)","Full template system","Version control setup","Team usage guide","Professional formatting","2 week delivery"]}
 ]$json$::jsonb,
 $json$[
   {"name":"Additional document","price":"R750","description":"Extra document with consistent formatting."},
   {"name":"Template conversion","price":"R650","description":"Convert existing document to professional template."},
   {"name":"Procedure manual","price":"R2,500","description":"Detailed procedure manual with steps and responsibilities."},
   {"name":"Form design","price":"R550","description":"Professional form with logical fields and branding."}
 ]$json$::jsonb,
 'published')
ON CONFLICT (service_slug) DO NOTHING;

COMMIT;
