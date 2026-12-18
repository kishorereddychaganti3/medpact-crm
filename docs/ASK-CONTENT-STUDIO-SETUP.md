# Medpact Ask Content Studio — Milestone 1 setup

This module lives inside the existing Ask.medpact Next.js application. It is additive: the patient-facing Ask home page, chat page, chat API, and provider discovery routes are not changed.

## Routes

- Ask-host dashboard: `https://ask.medpact.in/studio`
- Topic research: `/studio/topics`
- Script generator: `/studio/scripts`
- Character library: `/studio/characters`
- Content library and approvals: `/studio/library`

The Ask host rewrite in `proxy.js` maps these paths to `app/ask/studio`. No proxy changes are required.

## Required environment variables

Add these as **server-side Vercel environment variables**. Do not prefix any of them with `NEXT_PUBLIC_`.

| Variable | Purpose |
| --- | --- |
| `MEDPACT_CONTENT_STUDIO_USERNAME` | Private Content Studio login username |
| `MEDPACT_CONTENT_STUDIO_PASSWORD` | A new, strong password used only for this workspace |
| `MEDPACT_CONTENT_STUDIO_SECRET` | Random signing secret, at least 32 characters |
| `OPENAI_API_KEY` | Existing server-side OpenAI API key |
| `MEDPACT_CONTENT_RESEARCH_MODEL` | Optional; defaults to `gpt-6.3-astra`, which must support Responses API web search |
| `MEDPACT_CONTENT_MODEL` | Optional script-generation model; falls back to `MEDPACT_ASK_MODEL`, then `gpt-4o-mini` |
| `SUPABASE_URL` | Existing Supabase project URL; code also accepts `NEXT_PUBLIC_SUPABASE_URL` |
| `SUPABASE_SERVICE_ROLE_KEY` | Existing server-only Supabase service-role key |

Generate a strong signing secret in a terminal:

```bash
openssl rand -hex 32
```

Use a new Content Studio password rather than reusing a CRM or Supabase password. Set the variables for the Vercel Preview environment first while testing the feature branch. Add them to Production only after approval to release.

## Database setup

Apply the additive SQL in:

`supabase/migrations/20261218000100_create_ask_content_studio.sql`

Run it against the **Medpact application's Supabase project**, not another project. It creates:

- `ask_content_topics`
- `ask_content_characters`
- `ask_content_scripts`
- `ask_content_script_versions`
- `ask_content_approvals`

RLS is enabled on every new table. No anonymous or authenticated-user policies are added. The server uses the service-role key only after checking the signed Content Studio cookie. The migration does not alter existing patient tables or policies.

## Workflow

1. Sign in at `/studio`.
2. Generate topic ideas. Topic research uses OpenAI Responses API web search with a restricted list of health-authority and research domains. Source URLs are saved with the topic where returned.
3. Review each topic and verify the sources and medical claims. AI suggestions are not clinical approval.
4. Generate a script in English, Telugu or Hindi. A saved topic's research context and source URLs are carried into the script.
5. Create character profiles with stable appearance, wardrobe, personality, speaking style and a reference image URL. Character voice IDs are intentionally reserved for Milestone 2.
6. Edit scripts, save versions, submit for review, approve or return for revision. Approval is an internal content-workflow status; it does not mean the content is medically certified or automatically published.

## Safety and security

- Content Studio authentication is separate from the public Ask experience.
- The session is signed server-side and stored in an HttpOnly, SameSite=Strict cookie.
- Mutating endpoints require a same-origin request and a valid session.
- Service-role credentials are never sent to the browser.
- AI-generated health information must be checked against its cited sources and reviewed by a qualified clinician before public release.
- Never enter identifiable patient information into topic or script prompts.
- The workspace does not generate voices, animate characters, render video or publish to social platforms. Those are later milestones.

## Milestone 1 verification checklist

- [ ] Migration applied to the Medpact Supabase project.
- [ ] Preview environment variables configured.
- [ ] `/studio` login succeeds with the new credentials.
- [ ] Unauthenticated requests to `/api/ask-studio/*` return HTTP 401.
- [ ] Topic research returns source-linked suggestions and saves them.
- [ ] Topics can be selected and passed into script generation.
- [ ] Scripts can be generated in English, Telugu and Hindi.
- [ ] Scripts can be edited and saved with version history.
- [ ] Scripts can be submitted, approved and returned for revision with audit history.
- [ ] Character profiles can be created and approved.
- [ ] Existing Ask patient home, chat and chat API still work unchanged.
- [ ] Vercel Preview build and browser tests pass before production release.
