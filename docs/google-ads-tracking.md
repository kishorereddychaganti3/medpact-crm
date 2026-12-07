# Medpact Google Ads and conversion tracking

## Current implementation

- Google Tag Manager loads only on `www.medpact.in` and `medpact.in`.
- It remains disabled until `NEXT_PUBLIC_GTM_ID` is configured in Vercel.
- The website emits non-personal dataLayer events:
  - `doctor_registration_success`: after a doctor profile is successfully saved.
  - `doctor_vacancy_whatsapp_click`: when a visitor clicks a vacancy's WhatsApp enquiry link.
- Events intentionally exclude names, phone numbers, email addresses, and other personal data.

## Deployment setup

1. Create a Google Tag Manager account and a Web container for `www.medpact.in`.
2. Review and publish the site's privacy/cookie notice and consent approach before enabling advertising or analytics tags.
3. Add `NEXT_PUBLIC_GTM_ID` to the Vercel Production environment, using the actual container ID (format: `GTM-XXXXXXX`). Do not put a Google Ads conversion ID in this variable.
4. Redeploy the production site.
5. In GTM, create Custom Event triggers for `doctor_registration_success` and `doctor_vacancy_whatsapp_click`.
6. Configure GA4 and Google Ads conversion tags in GTM. Treat successful doctor registration as the primary lead conversion; treat WhatsApp clicks as a secondary conversion until lead quality is verified.
7. Test with GTM Preview and Google Tag Assistant before publishing the GTM container.

## Google Ads account

The Google Ads account, billing profile, campaign, keyword forecasts, conversion actions, and budget are not created by this code. Create the account using the Medpact business details, then use Keyword Planner with India as the target location before setting the campaign budget.

## Important

Google Ads cannot guarantee the top organic result or a fixed ad position. Search campaign performance depends on auction competition, bids, ad relevance, landing-page experience, targeting, and conversion quality.
