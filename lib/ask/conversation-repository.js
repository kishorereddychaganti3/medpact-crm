import "server-only"

import { createInitialAskState, validateAskState } from "./conversation-state.js"

const MESSAGE_KINDS = new Set(["chat", "clinical_guidance", "care_choice", "provider_search", "handoff", "appointment", "system_event"])

function firstRow(value) {
  return Array.isArray(value) ? value[0] || null : value || null
}

function throwIfError(error, operation) {
  if (error) {
    const wrapped = new Error(`Medpact Ask ${operation} failed.`)
    wrapped.cause = error
    throw wrapped
  }
}

export function normalizeAskTurnClaim(value) {
  const row = firstRow(value)
  if (!row || typeof row !== "object") throw new Error("Medpact Ask returned an invalid turn claim.")
  return {
    allowed: row.allowed === true,
    requiresAuth: row.requires_auth === true,
    sessionMismatch: row.session_mismatch === true,
    isReplay: row.is_replay === true,
    turnId: row.turn_id || null,
    messageCount: Number(row.message_count || 0),
    status: row.turn_status || null,
    responsePayload: row.response_payload || null,
    statePayload: row.state_payload || null
  }
}

export async function beginAskTurn(db, { sessionId, userId = null, clientTurnId, message }) {
  if (!db?.rpc) throw new Error("Medpact Ask database client is unavailable.")
  const { data, error } = await db.rpc("begin_ask_chat_turn", {
    p_session_id: sessionId,
    p_user_id: userId,
    p_client_turn_id: clientTurnId,
    p_user_message: String(message || "").trim()
  })
  throwIfError(error, "turn claim")
  return normalizeAskTurnClaim(data)
}

export async function loadAskConversation(db, { sessionId, userId = null }) {
  if (!db?.from) throw new Error("Medpact Ask database client is unavailable.")
  const { data: session, error: sessionError } = await db.from("ask_chat_sessions")
    .select("session_id,user_id,user_message_count")
    .eq("session_id", sessionId)
    .maybeSingle()
  throwIfError(sessionError, "session load")
  if (!session) throw new Error("Medpact Ask session was not found.")
  if (session.user_id && session.user_id !== userId) {
    const error = new Error("Medpact Ask session ownership mismatch.")
    error.code = "SESSION_MISMATCH"
    throw error
  }

  const [{ data: messages, error: messagesError }, { data: storedState, error: stateError }] = await Promise.all([
    db.from("ask_chat_messages").select("sequence_no,role,content,message_kind,metadata,created_at")
      .eq("session_id", sessionId).order("sequence_no", { ascending: true }),
    db.from("ask_chat_conversation_state").select("current_concern,clinical_specialty,preferred_city,provider_intent,flow_state,selected_care_path,last_search_city,last_search_specialty,last_search_at,state_version,metadata")
      .eq("session_id", sessionId).maybeSingle()
  ])
  throwIfError(messagesError, "message load")
  throwIfError(stateError, "conversation state load")

  return {
    session: { sessionId: session.session_id, userId: session.user_id, messageCount: Number(session.user_message_count || 0) },
    messages: (messages || []).map(row => ({
      sequence: Number(row.sequence_no), role: row.role, content: row.content,
      kind: row.message_kind, metadata: row.metadata || {}, createdAt: row.created_at
    })),
    state: storedState ? { ...createInitialAskState(), ...storedState } : createInitialAskState()
  }
}

export async function completeAskTurn(db, { turnId, assistantMessage, assistantKind = "chat", state, responsePayload = {} }) {
  if (!db?.rpc) throw new Error("Medpact Ask database client is unavailable.")
  const message = String(assistantMessage || "").trim()
  if (!turnId || !message || message.length > 8000) throw new Error("Invalid Medpact Ask turn completion.")
  if (!MESSAGE_KINDS.has(assistantKind)) throw new Error("Invalid Medpact Ask message kind.")
  if (!validateAskState(state)) throw new Error("Invalid Medpact Ask conversation state.")

  const { data, error } = await db.rpc("complete_ask_chat_turn", {
    p_turn_id: turnId, p_assistant_message: message, p_assistant_kind: assistantKind,
    p_state: state, p_response_payload: responsePayload
  })
  throwIfError(error, "turn completion")
  const row = firstRow(data)
  if (!row || row.completed !== true) throw new Error("Medpact Ask turn could not be completed.")
  return { completed: true, stateVersion: Number(row.state_version || state.state_version || 0) }
}

export async function failAskTurn(db, turnId) {
  if (!db?.rpc || !turnId) throw new Error("Invalid Medpact Ask turn failure request.")
  const { data, error } = await db.rpc("fail_ask_chat_turn", { p_turn_id: turnId })
  throwIfError(error, "turn failure")
  return firstRow(data) === true || data === true
}
