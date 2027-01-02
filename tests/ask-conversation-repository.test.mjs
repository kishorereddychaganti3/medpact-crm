import test from "node:test"
import assert from "node:assert/strict"
import {
  beginAskTurn,
  completeAskTurn,
  normalizeAskTurnClaim
} from "../lib/ask/conversation-repository.js"
import { createInitialAskState } from "../lib/ask/conversation-state.js"

test("normalizes an allowed first turn claim", () => {
  assert.deepEqual(normalizeAskTurnClaim([{
    allowed: true, requires_auth: false, session_mismatch: false,
    is_replay: false, turn_id: "turn-id", message_count: 1,
    turn_status: "processing"
  }]), {
    allowed: true, requiresAuth: false, sessionMismatch: false,
    isReplay: false, turnId: "turn-id", messageCount: 1,
    status: "processing", responsePayload: null, statePayload: null
  })
})

test("beginAskTurn sends the idempotency key and current message to the RPC", async () => {
  let received
  const db = { rpc: async (name, args) => {
    received = { name, args }
    return { data: [{ allowed: true, turn_id: "t1", message_count: 1 }], error: null }
  } }
  const claim = await beginAskTurn(db, {
    sessionId: "session-id", userId: null, clientTurnId: "client-turn-id", message: "  knee pain  "
  })
  assert.equal(received.name, "begin_ask_chat_turn")
  assert.equal(received.args.p_client_turn_id, "client-turn-id")
  assert.equal(received.args.p_user_message, "knee pain")
  assert.equal(claim.turnId, "t1")
})

test("completeAskTurn validates state and calls the transactional completion RPC", async () => {
  let received
  const db = { rpc: async (name, args) => {
    received = { name, args }
    return { data: [{ completed: true, state_version: 1 }], error: null }
  } }
  const state = { ...createInitialAskState(), state_version: 1 }
  const result = await completeAskTurn(db, {
    turnId: "t1", assistantMessage: "How can I help?", state
  })
  assert.equal(received.name, "complete_ask_chat_turn")
  assert.equal(received.args.p_assistant_message, "How can I help?")
  assert.equal(result.completed, true)
  assert.equal(result.stateVersion, 1)
})

test("completeAskTurn rejects unknown message kinds before writing", async () => {
  const db = { rpc: async () => { throw new Error("must not call") } }
  await assert.rejects(() => completeAskTurn(db, {
    turnId: "t1", assistantMessage: "Hello", assistantKind: "unknown",
    state: createInitialAskState()
  }), /Invalid Medpact Ask message kind/)
})
