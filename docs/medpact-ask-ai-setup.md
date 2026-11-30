# Medpact Ask — AI setup

## Required Vercel environment variable

Add this variable to the Vercel project that deploys the Medpact CRM repository:

- Name: `OPENAI_API_KEY`
- Value: your OpenAI API key

Keep this key server-side. Do not prefix it with `NEXT_PUBLIC_`, do not place it in browser code, and do not commit it to GitHub.

Optional model override:

- Name: `MEDPACT_ASK_MODEL`
- Value: `gpt-4o-mini`

The API route defaults to `gpt-4o-mini` if the optional model variable is not set.

After saving environment variables, redeploy the project. The chat endpoint is:

`POST /api/ask/chat`

## Current implementation boundary

The chat can understand a patient's request and ask for relevant details such as specialty and city. It does not yet search a doctor or hospital directory. It must not invent providers or claim that a provider is verified.

The first AI release is a controlled discovery assistant, not a diagnostic or treatment service. The API does not intentionally save conversations (`store: false` is sent to the Responses API); the browser currently keeps the visible conversation in page state only.

## Before public launch

Do not treat this first API release as production-ready for unrestricted public traffic. Add server-enforced per-user usage limits, registration/phone verification, abuse protection, privacy notice and consent, and provider-source verification before opening it broadly. A browser-only three-query counter is not an enforceable usage limit.
