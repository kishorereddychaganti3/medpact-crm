# Medpact Ask — Conversation State Contract

Status: Phase 3 implementation baseline (migration authored; not applied to production)  
Scope: Patient-facing Ask conversation orchestration only  
Implementation rule: additive and backwards-compatible until the new flow passes regression tests. Do not alter recruitment CRM, doctor/hospital source records, Google OAuth configuration, or the existing human-handoff delivery path as part of this phase.

## 1. Architecture

The server is the source of truth for conversation state. The browser sends only the current message, session ID, language preference, and authenticated access token. The server loads prior messages and structured state from Supabase, classifies the current turn, applies deterministic state transitions, and then invokes AI only for patient-facing language generation or ambiguity resolution.

Pipeline:

1. Validate origin, payload size, session UUID, and rate limit.
2. Resolve the Supabase user from the bearer token.
3. Atomically claim the user message and enforce the two-message guest limit.
4. Load the session's ordered messages and structured conversation state.
5. Normalize language/script and extract current-turn intent.
6. Resolve clinical concern against the approved specialty catalogue.
7. Apply state transition rules.
8. If needed, query the approved provider directory using canonical specialty and explicit location.
9. Persist user message, assistant response, and state update as one logical turn.
10. Return the response and structured UI action metadata.

## 2. Existing database contract verified

The connected Medpact Supabase project already contains:

- `ask_chat_sessions`: session ownership and guest message count.
- `ask_chat_messages`: ordered durable messages, role, kind, and JSON metadata.
- `ask_chat_conversation_state`: structured workflow state.
- `ask_human_handoffs`: patient-authorized human coordination requests.
- `claim_ask_chat_message(uuid, uuid)`: existing atomic guest/auth message gate.
- `touch_ask_chat_conversation_state()`: state timestamp trigger.

The state table currently defines:

- `current_concern`
- `clinical_specialty`
- `preferred_city`
- `provider_intent`
- `flow_state`
- `selected_care_path`
- `last_search_city`
- `last_search_specialty`
- `last_search_at`
- `state_version`
- `metadata`

The live audit found 29 session rows and zero rows in the durable message and structured state tables. This means those persistence tables exist but the current chat route/client is not yet using them as the authoritative conversation store.

No RLS policies were returned for the four Ask tables. They must remain inaccessible to anon/authenticated direct Data API access; trusted server routes should use the service role, with explicit user/session ownership checks in every route. Do not add permissive browser policies.

## 3. State model

Allowed `flow_state` values (matching the existing database constraint):

- `conversation`: normal informational exchange.
- `awaiting_care_choice`: user has received an explanation and is choosing online, human, or nearby care.
- `awaiting_city`: nearby search selected but preferred city is missing.
- `searching_directory`: canonical request and location are ready; server is executing search.
- `showing_results`: verified directory results have been returned.
- `online_options`: user selected online consultation; show the configured appointment options without directory search.
- `human_handoff`: user selected human support; collect contact details and consent.
- `completed`: a flow has completed; a new user concern can reopen normal conversation.

Allowed `provider_intent` values (matching the existing database constraint):

- `none`
- `doctors`
- `hospitals`
- `doctors_and_hospitals`

Allowed `selected_care_path` values:

- `none`
- `online`
- `human`
- `nearby`

The state row is versioned. Every successful transition increments `state_version`. A stale client must not overwrite a newer state version.

## 4. Deterministic transition rules

| Current state | Patient input | Next state | Required behavior |
|---|---|---|---|
| conversation | symptom or medical concern | awaiting_care_choice | Resolve likely specialty; explain navigation only, not diagnosis; offer the three care paths. |
| conversation | direct provider search with city | searching_directory | Resolve exact catalogue specialty and city; search only approved directory records. |
| conversation | direct provider search without city | awaiting_city | Ask for preferred city; do not infer device location. |
| awaiting_care_choice | online consultation | online_options | Do not call provider search. |
| awaiting_care_choice | human support | human_handoff | Require sign-in, contact details, and explicit consent before handoff. |
| awaiting_care_choice | nearby search | awaiting_city or searching_directory | Ask city if missing; otherwise search. |
| awaiting_city | city/location only | searching_directory | Preserve the latest unresolved concern and selected nearby path. |
| showing_results | new medical concern | awaiting_care_choice | Replace the old concern and specialty; do not carry the old specialty forward. |
| any state | explicit new concern | awaiting_care_choice | New concern supersedes old concern and clears stale search-specific context. |
| any state | emergency red flags | conversation | Give immediate emergency guidance; do not delay for classification or directory lookup. |

A location-only answer may inherit only the latest unresolved concern and pending nearby-search choice. It must never revive an older concern.

## 5. Clinical intent contract

- AI may interpret natural language, mixed languages, regional scripts, and transliteration.
- Deterministic normalization and the approved catalogue decide the final canonical specialty.
- The canonical specialty must be an exact value available in the live Medpact specialty table.
- If two specialties remain plausible, ask a short clarification question.
- If the concern is vague, use general-care navigation or ask a clarification; never force a narrow specialty.
- A new concern replaces the previous concern.
- Clinical guidance is navigation information, not diagnosis or treatment advice.

## 6. Location and provider search contract

- Search requires explicit patient intent to find/show/recommend providers or an explicit selection of the nearby path.
- Never treat a symptom question or a city mentioned as background as search consent.
- Never use device location unless the patient explicitly chooses current location/near me for this search.
- Resolve the patient's preferred city against the live city catalogue and known aliases.
- Search the existing approved public directory only (`ask_public_directory_enabled = true`).
- Doctors must match the canonical specialty when one is specified.
- Return both doctors and hospitals for either provider category request, per product requirement.
- Apply verified distance filtering; do not claim a 100 km radius if a record's coordinates cannot support that calculation.
- Rank by clinical relevance first, then distance, then the existing approved Medpact score.
- Return at most 3 doctors and 3 hospitals.
- Never invent providers, availability, qualifications, addresses, or scores.
- If no match exists, offer human coordination in reassuring language without exposing internal database coverage.

## 7. Authentication and message counting

The existing database RPC increments the guest message count and allows up to two unauthenticated user messages. The third patient message must be held until Google sign-in succeeds.

Implementation must avoid counting a single message twice when a request is retried or the user resumes after OAuth. The current RPC increments on each call, so the replacement must add an idempotency/turn key or equivalent transaction-safe claim mechanism before switching the client to server-authoritative persistence. Do not simply call the current RPC again during a retry.

The browser must not be trusted to supply authoritative conversation history or message count.

## 8. Persistence and concurrency

- Persist each user turn with a unique session-scoped sequence number.
- Persist assistant messages with message kind and structured action metadata.
- Store only information needed for the care-navigation workflow.
- Do not persist raw sensitive clinical details beyond the approved retention and privacy policy.
- Use a transaction/RPC for state transition plus message insertion, with optimistic state-version checking.
- Enforce session ownership: an authenticated session is bound to one Supabase user; a different user cannot take it over.
- A request retry must return the original turn result rather than append a duplicate.
- New conversation must create a new server session, not merely clear browser storage.

## 9. Safety and product invariants

- Emergency red flags bypass ordinary workflow and directory discovery.
- Never diagnose or prescribe.
- Never fabricate provider records.
- Online consultation must remain separate from directory search.
- Human handoff must continue to use the existing consent-based handoff table and Resend notification path.
- Patient-facing language should match the selected supported language; the current chat route's English-only instruction must be removed only after multilingual response tests pass.
- Preserve the current Medpact Ask visual design and existing authentication experience.

## 10. Required regression tests before implementation rollout

1. Telugu symptom message -> correct canonical specialty and Telugu response.
2. Hindi transliteration -> correct intent and specialty.
3. English symptom question -> explanation only, no directory search.
4. Explicit doctor search with city -> doctors and hospitals, max 3 each.
5. Hospital search -> both categories, max 3 each.
6. Symptom followed by city -> latest concern retained.
7. Old concern followed by a new concern -> old specialty cleared.
8. Online consultation selection -> no provider API call.
9. Human handoff -> sign-in, consent, DB insert, and notification behavior.
10. Third guest message -> Google auth required before processing.
11. OAuth resume -> held message processed once, not duplicated.
12. Concurrent duplicate request -> one persisted user turn.
13. Session ownership mismatch -> rejected.
14. No matching provider -> safe coordination offer, no invented provider.
15. Ungeocodable location -> no false distance/radius claim.
16. Emergency red flag -> immediate 112/emergency guidance.
17. Provider API/database timeout -> clear retry path, no false success.
18. Existing page layout and mobile composer -> no visual regression.

## 11. Rollout order

1. Add idempotent turn-claim and transactional state/message RPCs as additive migrations.
2. Implement server-side conversation repository and deterministic state machine.
3. Add multilingual intent normalization and response generation.
4. Adapt provider search to accept only canonical server-resolved search requests.
5. Change the client to render server-provided state/actions and remove browser-authoritative history.
6. Run automated tests, then staging smoke tests.
7. Deploy only after all gates pass; retain a rollback path to the current endpoints.


## 12. Phase 3 implementation artifacts

The repository now contains:

- `lib/ask/conversation-state.js`: pure deterministic state transition helpers using only the database-approved enum values.
- `supabase/migrations/20270102000100_ask_idempotent_conversation_turns.sql`: additive `ask_chat_turns` table plus server-only begin/complete RPCs. The begin RPC serializes claims on the session row, binds authenticated ownership, enforces the two-message guest limit, and returns an existing turn for duplicate client turn IDs without incrementing the count again. Reusing a client turn ID with different message text is rejected.
- `tests/ask-conversation-state.test.mjs`: state transition regression tests.
- Package scripts: `npm run test:ask-state` and `npm run test:ask`.

The migration has **not** been applied to the live Supabase project. The chat route and browser client have **not** been switched to these new RPCs yet. This is intentional: route integration must supply a stable client turn ID, load server history, complete/persist each turn, and handle OAuth resume/replay before the old message-claim RPC can be retired. Run the full test suite and validate the migration against the live schema before applying it.

## 13. Phase 4 implementation baseline

The development branch `phase4/ask-server-conversation` now includes:

- `lib/ask/conversation-repository.js`: server-only repository helpers for idempotent turn claims, loading durable messages and structured state with session ownership checks, and transactional turn completion through the Phase 3 RPCs.
- `tests/ask-conversation-repository.test.mjs`: focused regression tests for turn-claim normalization, idempotency-key forwarding, completion RPC invocation, and validation before database writes.
- `package.json`: `test:ask-repository` and an aggregate `test:ask` command that includes specialty, state, and repository tests.
- The duplicate orphaned regular-expression fragment in `AskChatClient.js` has been removed and the specialty-navigation helper restored to a syntactically complete function.

This phase is a server-side repository foundation, not a production route cutover. The chat endpoint still uses the legacy message-claim RPC and browser-supplied history until the additive Phase 3 migration is validated and applied in a controlled database change. Do not switch the live route to the new RPCs before that migration exists in the target database. The new repository helpers are not yet called by the live chat endpoint.

Validation status: source changes have been committed and read back from GitHub. Automated tests and a full Next.js build have not yet been executed in this environment. Do not mark this phase as release-ready until those checks pass.

## 14. Phase 5 — turn reliability and migration safety

The development branch `phase5/ask-turn-reliability` hardens the not-yet-applied Phase 3 migration and its server repository:

- The begin, complete, and failure RPCs use an empty `search_path` in their `SECURITY DEFINER` definitions. All application tables are schema-qualified, and execution is explicitly restricted to `service_role`.
- A retry of a completed turn returns the stored response without inserting duplicate messages.
- A failed turn can be retried with the same client turn ID without consuming another guest message.
- A processing turn can be reclaimed after a two-minute lease expires. A recent processing turn remains claimed, preventing concurrent duplicate AI work.
- Turn claim, completion, and failure operations now use a consistent session-before-turn lock order.
- Empty state strings are written as empty strings rather than SQL NULL, matching the live conversation-state columns' NOT NULL constraints.
- Added a server repository helper for marking a turn failed and regression tests for repository behaviour and migration invariants.

**Live database verification:** the Medpact production project currently has the original `claim_ask_chat_message` RPC only. `ask_chat_turns`, `begin_ask_chat_turn`, `complete_ask_chat_turn`, and `fail_ask_chat_turn` do not exist. No production schema changes were made.

**Important rollout gate:** this migration is still un-applied. Do not enable the new route or set any feature flag until the migration has been reviewed and applied through the approved database change process. Automated tests and a full application build have not yet been executed here.


## 15. Phase 6 — callback and WhatsApp assistance (no live chat)

Medpact Ask does not provide real-time human chat or an agent waiting in the conversation. When a patient requests a person, representative, customer care, or personal assistance, the UI opens the consent-based assistance request form. It collects a phone number, preferred city, optional name, and preferred follow-up channel (WhatsApp or phone call). A patient must explicitly consent before submission. The server stores the request in `ask_human_handoffs` and sends a Resend notification to `info@medpact.in`. The Medpact team then follows up asynchronously using the selected channel. The patient-facing confirmation must not imply that a live agent is joining or that a real-time chat has started.

The Resend call uses a request-specific idempotency key based on the persisted handoff ID, so a retry of the same notification does not intentionally create a duplicate email. Notification delivery status and error information remain recorded on the handoff row. The email sender and recipient remain configurable through the existing server environment variables, defaulting to the approved Medpact address.

Phase 6 changes are on `phase6/ask-callback-workflow`. No production database migration or Vercel deployment is included.
