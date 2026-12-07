# Medpact SEO and Google Ads readiness

## Public website

- Primary public domain: https://www.medpact.in
- Doctor vacancies: https://www.medpact.in/vacancies
- Doctor jobs landing page: https://www.medpact.in/doctor-jobs
- Doctor registration: https://www.medpact.in/register
- Hospital information: https://www.medpact.in/hospital-recruitment

## Technical SEO in the application

- Root metadata defines the Medpact site title, description, canonical base, Open Graph and robots directives.
- Public vacancy and doctor-job pages provide page-specific metadata and canonical URLs.
- The dynamic sitemap includes the public static pages and location/specialty pages generated from currently open vacancies only.
- The robots route publishes the sitemap URL and disallows API endpoints.
- Doctor registration has page-specific title, description, Open Graph and canonical metadata.
- Public vacancy SEO queries deliberately omit hospital-identifying information.

## Google Ads tracking

- Google Tag Manager is included in the public recruitment app but remains inactive until the real `NEXT_PUBLIC_GTM_ID` is configured in Vercel.
- The website emits `doctor_registration_success` only after a doctor record is successfully saved.
- The website emits `doctor_vacancy_whatsapp_click` when a visitor clicks a vacancy WhatsApp enquiry link.
- These events do not include names, phone numbers, email addresses or other direct personal information.
- Successful doctor registration should be configured as the primary Google Ads lead conversion. WhatsApp clicks should remain secondary until lead quality is reviewed.

## Before enabling tags or paid campaigns

1. Create the Medpact Google Tag Manager web container and use its actual GTM ID.
2. Review the privacy notice and consent requirements for analytics and advertising tags. Do not enable advertising tags until this is addressed.
3. Add the actual GTM ID to the Vercel Production environment as `NEXT_PUBLIC_GTM_ID`.
4. Redeploy and test the registration event using GTM Preview and Google Tag Assistant.
5. Configure the GA4 and Google Ads conversion tags in GTM; do not send personal information in event parameters.
6. Verify the conversion only fires after a successful database insert.
7. Create and review a Search campaign. Keep the campaign paused until the business approves billing, daily budget, locations, keywords and ad copy.

## Not configured by this repository

- Google Ads account, billing profile, payment method or campaign activation.
- Google Tag Manager container ID or Google Ads conversion ID.
- Google Search Console ownership verification or sitemap submission.
- Advertising budget or bid strategy.

No paid advertising is activated by these code changes.
