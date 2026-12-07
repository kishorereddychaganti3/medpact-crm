# Medpact Google Search Ads — initial campaign plan

This is a planning document, not an activated campaign. Search volume, CPC, competition and forecast values must be checked in Google Ads Keyword Planner after the account is created. Do not invent estimates or use these phrases as a substitute for live vacancy availability.

## Campaign 1 — Doctors looking for jobs

**Goal:** Qualified doctor profile registrations.

**Suggested landing pages**
- General intent: https://www.medpact.in/doctor-jobs
- Current openings: https://www.medpact.in/vacancies
- Conversion destination: https://www.medpact.in/register

**Ad group: Doctor jobs**
- doctor jobs in India
- doctor vacancies in India
- medical jobs for doctors
- doctor recruitment jobs
- doctor job openings
- hospital jobs for doctors

**Ad group: Specialist and consultant doctors**
- specialist doctor jobs
- consultant doctor vacancies
- MD doctor jobs
- MS doctor jobs
- specialist medical vacancies
- consultant physician jobs

**Ad group: Medical officer roles**
- medical officer jobs
- RMO doctor jobs
- duty doctor vacancies
- resident medical officer jobs

Only retain role keywords when the live vacancy inventory and registration process support the search intent.

## Campaign 2 — Location-specific doctor jobs

Use only locations for which Medpact has current, relevant open vacancies and a matching landing page.

Examples of keyword patterns:
- doctor jobs in [city]
- doctor vacancies in [state]
- [specialty] jobs in [city]
- consultant doctor jobs in [city]

Use the matching live page under /doctor-jobs/. Do not create ads for cities or specialties with no matching openings.

## Campaign 3 — Hospital recruitment enquiries

**Goal:** Genuine hospital / healthcare employer enquiries. Keep separate from the doctor job campaign.

**Landing page:** https://www.medpact.in/hospital-recruitment

Suggested keyword themes:
- doctor recruitment agency India
- doctor recruitment for hospitals
- hospital doctor staffing
- specialist doctor recruitment
- consultant doctor recruitment

Review the actual service scope and lead-handling process before activating this campaign.

## Initial negative keyword candidates

Review search terms after launch and add negatives where irrelevant. Candidate exclusions include:
- nursing
- nurse jobs
- pharmacist
- lab technician
- medical representative
- medical sales
- medical college
- MBBS admission
- medical entrance exam
- NEET
- course
- coaching
- internship
- free
- government exam
- patient appointment
- hospital treatment
- doctor consultation

Do not apply a negative keyword if Medpact intentionally wants that audience.

## Conversion measurement

- **Primary:** doctor_registration_success, fired only after a doctor record is successfully saved.
- **Secondary:** doctor_vacancy_whatsapp_click, an enquiry-intent signal, not proof of a qualified lead.
- Keep hospital enquiries separate from doctor registrations so campaign reporting does not mix audiences.
- Never include names, phone numbers, email addresses, medical details or other personal data in analytics event parameters.

## Launch checklist

1. Create the Google Ads account and Google Tag Manager web container.
2. Verify Medpact website ownership in Google Search Console and submit https://www.medpact.in/sitemap.xml.
3. Review the privacy notice and consent implementation before enabling advertising/analytics tags.
4. Add the actual GTM container ID to Vercel Production and verify events with GTM Preview / Tag Assistant.
5. In Keyword Planner, set India or the actual intended service area, English and relevant language settings; export keyword ideas and forecasts.
6. Review search intent, current vacancy coverage, landing-page relevance and negative keywords.
7. Build campaigns paused. Check billing, daily budget, locations, schedule, final URLs and conversion settings before enabling.
8. Start with a controlled budget approved by the business and assess qualified doctor registrations, not clicks alone.

## Important limitations

- No live keyword volume, CPC or competition values are included because Keyword Planner data is account- and date-specific.
- This plan does not create or activate campaigns, set a budget, or authorize billing.
- Google Ads results and ad positions are not guaranteed.