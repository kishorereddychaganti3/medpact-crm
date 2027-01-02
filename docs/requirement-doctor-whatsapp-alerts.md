# Requirement doctor WhatsApp alerts

When a team member saves one or more requirements in the dashboard, the CRM loads the matching doctor list for each new requirement and sends it to the configured recipient using the WhatsApp Cloud API.

The message includes CRM doctors marked Available and national records with a published professional phone. National database availability is not confirmed, so those entries are labeled “availability unverified”. Candidate matching uses the existing nearby-doctors search with a 100 km radius and includes nationwide relocation matches.

## Vercel environment

Configure these values for production (and preview if needed):

- `WHATSAPP_REQUIREMENT_ALERT_TO`: recipient phone number in international format, digits only. The provided recipient is already stored in the Medpact Vercel project.
- `WHATSAPP_CLOUD_API_ACCESS_TOKEN`: server-side WhatsApp Cloud API access token.
- `WHATSAPP_CLOUD_API_PHONE_NUMBER_ID`: sender phone number ID from Meta.
- `WHATSAPP_GRAPH_API_VERSION`: supported Graph API version, for example `v27.0`.
- `WHATSAPP_REQUIREMENT_ALERT_TEMPLATE`: approved template name.
- `WHATSAPP_REQUIREMENT_ALERT_LANGUAGE`: optional template language code; defaults to `en_US`.

Create and approve a utility template with one body text parameter, for example:

```text
Medpact doctor matches:
{{1}}
```

The template must be approved before the API can deliver alerts outside an active customer service window. Keep credentials in encrypted Vercel environment variables; never expose them to client-side code.
