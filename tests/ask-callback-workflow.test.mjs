import test from "node:test"
import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"

const client = await readFile(new URL("../app/ask/chat/AskChatClient.js", import.meta.url), "utf8")
const handoff = await readFile(new URL("../app/api/ask/handoff/route.js", import.meta.url), "utf8")
const chat = await readFile(new URL("../app/api/ask/chat/route.js", import.meta.url), "utf8")

test("patient-facing human assistance is described as asynchronous WhatsApp or phone follow-up", () => {
  assert.match(client, /Medpact does not offer live chat/)
  assert.match(client, /Request WhatsApp \/ Phone Follow-up/)
  assert.match(client, /Our team will contact you through your selected method, WhatsApp or phone call/)
  assert.doesNotMatch(client, />Connect with a Human Agent</)
})

test("callback request requires a phone number and explicit consent", () => {
  assert.match(handoff, /phone: z\.string\(\)\.trim\(\)\.min\(8\)/)
  assert.match(handoff, /consent: z\.literal\(true\)/)
  assert.match(handoff, /preferred_contact_method: body\.contactMethod/)
  assert.match(handoff, /consent_to_contact: true/)
})

test("callback notification is sent to the Medpact inbox with an idempotency key", () => {
  assert.match(handoff, /MEDPACT_ASK_HANDOFF_EMAIL \|\| "info@medpact\.in"/)
  assert.match(handoff, /Idempotency-Key.*medpact-ask-handoff-\$\{data\.id\}/)
  assert.match(handoff, /notification_status: notificationStatus/)
})

test("chat instructions do not offer a live human agent", () => {
  assert.match(chat, /request a WhatsApp follow-up or phone call from Medpact/)\n  assert.doesNotMatch(chat, /connect with a Medpact human support agent/i)
  assert.doesNotMatch(chat, /connect with a Medpact human support agent/i)
})
