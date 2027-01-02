import test from "node:test"
import assert from "node:assert/strict"
import { beginAskTurn, completeAskTurn, normalizeAskTurnClaim } from "../lib/ask/conversation-repository.js"
import { createInitialAskState } from "../lib/ask/conversation-state.js"

test("normalizes an allowed turn claim", () => {
  assert.deepEqual(normalizeAskTurnClaim([{ allowed: true, requires_auth: false, session_mismatch: false, is_replay: false, turn_id: "t1", message_count: 1, turn_status: "processing" }]), {
    allowed: true, requiresAuth: false, sessionMismatch: false, isReplay: false, turnId: "t1",
    messageCount: 1, status: "processing", responsePayload: null, statePayload: null
  })
})

test("beginAskTurn sends the idempotency key and trimmed message", async () => {
  let received
  const db = { rpc: async (name, args) => { received = { name, args }; return { data: [{ allowed: true, turn_id: "t1", message_count: 1 }], error: null } } }
  const claim = await beginAskTurn(db, { sessionId: "s1", clientTurnId: "c1", message: " knee pain " })
  assert.equal(received.name, "begin_ask_chat_turn")
  assert.equal(received.args.p_client_turn_id, "c1")
  assert.equal(received.args.p_user_message, "knee pain")
  assert.equal(claim.turnId, "t1")
})

test("completeAskTurn calls the transactional completion RPC", async () => {
  let received
  const db = { rpc: async (name, args) => { received = { name, args }; return { data: [{ completed: true, state_version: 1 }], error: null } } }
  const result = await completeAskTurn(db, { turnId: "t1", assistantMessage: "How can I help?", state: { ...createInitialAskState(), state_version: 1 } })
  assert.equal(received.name, "complete_ask_chat_turn")
  assert.equal(received.args.p_assistant_message, "How can I help?")
  assert.deepEqual(result, { completed: true, stateVersion: 1 })
})

test("completeAskTurn rejects invalid message kinds before writing", async () => {
  const db = { rpc: async () => { throw new Error("RPC should not run") } }
  await assert.rejects(() => completeAskTurn(db, { turnId: "t1", assistantMessage: "Hello", assistantKind: "invalid", state: createInitialAskState() }), /Invalid Medpact Ask message kind/)
})

test("failAskTurn calls the server-only failure RPC", async () => {
  let received
  const { failAskTurn } = await import("../lib/ask/conversation-repository.js")
  const db = { rpc: async (name, args) => {
    received = { name, args }
    return { data: true, error: null }
  } }
  assert.equal(await failAskTurn(db, "turn-1"), true)
  assert.equal(received.name, "fail_ask_chat_turn")
  assert.equal(received.args.p_turn_id, "turn-1")
})
