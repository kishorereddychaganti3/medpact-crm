import { z } from "zod"
import { getAskAdminSupabase, getAskUser } from "../../../../lib/ask-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const schema = z.object({
  sessionId: z.string().uuid(),
  messages: z.array(z.object({
    role: z.enum(["user", "assistant", "system"]),
    content: z.string().trim().min(1).max(8000),
    messageKind: z.enum(["chat", "clinical_guidance", "care_choice", "provider_search", "handoff", "appointment", "system_event"]).optional().default("chat"),
    metadata: z.record(z.string(), z.unknown()).optional().default({})
  }).strict()).max(40).optional(),
  state: z.object({
    currentConcern: z.string().max(500).optional(),
    clinicalSpecialty: z.string().max(120).optional(),
    preferredCity: z.string().max(120).optional(),
    providerIntent: z.enum(["none", "doctors", "hospitals", "doctors_and_hospitals"]).optional(),
    flowState: z.enum(["conversation", "awaiting_care_choice", "awaiting_city", "searching_directory", "showing_results", "online_options", "human_handoff", "completed"]).optional(),
    selectedCarePath: z.enum(["none", "online", "human", "nearby"]).optional(),
    lastSearchCity: z.string().max(120).optional(),
    lastSearchSpecialty: z.string().max(120).optional(),
    lastSearchAt: z.string().datetime().nullable().optional(),
    metadata: z.record(z.string(), z.unknown()).optional()
  }).strict().optional()
}).strict()

function response(payload, status = 200) {
  return Response.json(payload, { status, headers: { "Cache-Control": "no-store, max-age=0" } })
}

export async function GET(request) {
  try {
    const sessionId = new URL(request.url).searchParams.get("sessionId")
    if (!z.string().uuid().safeParse(sessionId).success) return response({ error: "Invalid conversation session." }, 400)
    const user = await getAskUser(request)
    const db = getAskAdminSupabase()
    const { data: session, error: sessionError } = await db.from("ask_chat_sessions")
      .select("session_id,user_id,user_message_count").eq("session_id", sessionId).maybeSingle()
    if (sessionError) throw sessionError
    if (!session) return response({ error: "Conversation not found." }, 404)
    if (session.user_id && session.user_id !== (user?.id || null)) return response({ error: "This conversation belongs to another account." }, 403)
    if (session.user_id && !user) return response({ error: "Please sign in with Google to view this conversation.", code: "AUTH_REQUIRED" }, 401)
    const [{ data: messages, error: messagesError }, { data: state, error: stateError }] = await Promise.all([
      db.from("ask_chat_messages").select("sequence_no,role,content,message_kind,metadata,created_at").eq("session_id", sessionId).order("sequence_no", { ascending: true }).limit(500),
      db.from("ask_chat_conversation_state").select("*").eq("session_id", sessionId).maybeSingle()
    ])
    if (messagesError) throw messagesError
    if (stateError) throw stateError
    return response({ messages: messages || [], state: state || null, messageCount: session.user_message_count || 0 })
  } catch (error) {
    console.error("Ask conversation read error:", error?.message || error)
    return response({ error: "Unable to load this conversation right now." }, 500)
  }
}

export async function POST(request) {
  try {
    const raw = await request.json()
    const parsed = schema.safeParse(raw)
    if (!parsed.success) return response({ error: "Invalid conversation update." }, 400)
    const user = await getAskUser(request)
    const db = getAskAdminSupabase()
    const { data: session, error: sessionError } = await db.from("ask_chat_sessions")
      .select("session_id,user_id,message_count").eq("session_id", parsed.data.sessionId).maybeSingle()
    if (sessionError) throw sessionError
    if (!session) {
      const { error: createError } = await db.from("ask_chat_sessions").insert({
        session_id: parsed.data.sessionId,
        user_id: user?.id || null,
        user_message_count: 0
      })
      if (createError && createError.code !== "23505") throw createError
    }
    const { data: verifiedSession, error: verifyError } = await db.from("ask_chat_sessions")
      .select("session_id,user_id,user_message_count").eq("session_id", parsed.data.sessionId).maybeSingle()
    if (verifyError) throw verifyError
    if (!verifiedSession) return response({ error: "Conversation not found." }, 404)
    if (verifiedSession.user_id && verifiedSession.user_id !== (user?.id || null)) return response({ error: "This conversation belongs to another account." }, 403)
    if (verifiedSession.user_id && !user) return response({ error: "Please sign in with Google to continue.", code: "AUTH_REQUIRED" }, 401)
    if (user && !verifiedSession.user_id) {
      const { error: linkError } = await db.from("ask_chat_sessions").update({ user_id: user.id }).eq("session_id", parsed.data.sessionId).is("user_id", null)
      if (linkError) throw linkError
    }

    if (parsed.data.messages?.length) {
      const { data: latest, error: latestError } = await db.from("ask_chat_messages")
        .select("sequence_no").eq("session_id", parsed.data.sessionId).order("sequence_no", { ascending: false }).limit(1).maybeSingle()
      if (latestError) throw latestError
      const existingCount = latest?.sequence_no || 0
      const pendingMessages = parsed.data.messages.slice(existingCount)
      if (pendingMessages.length) {
        const rows = pendingMessages.map((item, index) => ({
          session_id: parsed.data.sessionId,
          user_id: user?.id || null,
          sequence_no: existingCount + index + 1,
          role: item.role,
          content: item.content,
          message_kind: item.messageKind,
          metadata: item.metadata
        }))
        const { error } = await db.from("ask_chat_messages").insert(rows)
        if (error) throw error
      }
    }

    if (parsed.data.state) {
      const state = parsed.data.state
      const values = {
        session_id: parsed.data.sessionId,
        user_id: user?.id || null,
        ...(state.currentConcern !== undefined ? { current_concern: state.currentConcern } : {}),
        ...(state.clinicalSpecialty !== undefined ? { clinical_specialty: state.clinicalSpecialty } : {}),
        ...(state.preferredCity !== undefined ? { preferred_city: state.preferredCity } : {}),
        ...(state.providerIntent !== undefined ? { provider_intent: state.providerIntent } : {}),
        ...(state.flowState !== undefined ? { flow_state: state.flowState } : {}),
        ...(state.selectedCarePath !== undefined ? { selected_care_path: state.selectedCarePath } : {}),
        ...(state.lastSearchCity !== undefined ? { last_search_city: state.lastSearchCity } : {}),
        ...(state.lastSearchSpecialty !== undefined ? { last_search_specialty: state.lastSearchSpecialty } : {}),
        ...(state.lastSearchAt !== undefined ? { last_search_at: state.lastSearchAt } : {}),
        ...(state.metadata !== undefined ? { metadata: state.metadata } : {})
      }
      const { error } = await db.from("ask_chat_conversation_state").upsert(values, { onConflict: "session_id" })
      if (error) throw error
    }
    return response({ success: true })
  } catch (error) {
    console.error("Ask conversation write error:", error?.message || error)
    return response({ error: "Unable to save this conversation right now." }, 500)
  }
}
