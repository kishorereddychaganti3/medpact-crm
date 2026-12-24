import { getAdminSupabase, getRequestSession, jsonError } from "../../../../lib/outreach-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function context(request) {
  const session = getRequestSession(request)
  if (!session) return { error: jsonError("Your session has expired. Please sign in again.", 401) }
  return { session, db: getAdminSupabase() }
}

export async function GET(request) {
  const ctx = context(request)
  if (ctx.error) return ctx.error
  const url = new URL(request.url)
  const activityId = url.searchParams.get("activityFor")
  try {
    if (activityId) {
      const { data, error } = await ctx.db.from("followup_activity").select("*").eq("followup_id", activityId).order("created_at", { ascending: false })
      if (error) throw error
      return Response.json({ success: true, activity: data || [] }, { headers: { "Cache-Control": "no-store" } })
    }
    const { data, error } = await ctx.db.from("followups").select("*").order("reminder_at", { ascending: true, nullsFirst: false }).order("created_at", { ascending: false })
    if (error) throw error
    return Response.json({ success: true, items: data || [] }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Follow-ups GET failed:", error)
    return jsonError("Unable to load follow-ups.", 500)
  }
}

export async function POST(request) {
  const ctx = context(request)
  if (ctx.error) return ctx.error
  try {
    const body = await request.json()
    const category = String(body.category || "")
    const title = String(body.title || "").trim()
    if (!["hospital", "doctor", "invoice"].includes(category) || !title) return jsonError("A valid follow-up type and description are required.", 400)
    const payload = { category, title: title.slice(0, 500), description: String(body.description || "").trim().slice(0, 4000) || null, reminder_at: body.reminder_at || null, created_by: ctx.session.username }
    const { data, error } = await ctx.db.from("followups").insert(payload).select("*").single()
    if (error) throw error
    const { error: historyError } = await ctx.db.from("followup_activity").insert({ followup_id: data.id, action: "Created", details: "Follow-up entry created", performed_by: ctx.session.username })
    if (historyError) {
      await ctx.db.from("followups").delete().eq("id", data.id)
      throw historyError
    }
    return Response.json({ success: true, item: data }, { status: 201, headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Follow-ups POST failed:", error)
    return jsonError("Unable to save follow-up.", 500)
  }
}

export async function PATCH(request) {
  const ctx = context(request)
  if (ctx.error) return ctx.error
  try {
    const body = await request.json()
    if (!body.id || (!["pending", "completed"].includes(body.status) && body.reminder_at === undefined)) return jsonError("A valid update is required.", 400)
    const changes = { updated_by: ctx.session.username, updated_at: new Date().toISOString() }
    if (body.status !== undefined) changes.status = body.status
    if (body.reminder_at !== undefined) changes.reminder_at = body.reminder_at || null
    const { data, error } = await ctx.db.from("followups").update(changes).eq("id", body.id).select("*").maybeSingle()
    if (error) throw error
    if (!data) return jsonError("Follow-up not found.", 404)
    const action = body.status ? (body.status === "completed" ? "Completed" : "Reopened") : "Reminder rescheduled"
    const details = body.reminder_at !== undefined ? (body.reminder_at ? "Reminder rescheduled" : "Reminder removed") : `Status changed to ${body.status}`
    const { error: historyError } = await ctx.db.from("followup_activity").insert({ followup_id: body.id, action, details, performed_by: ctx.session.username })
    if (historyError) throw historyError
    return Response.json({ success: true, item: data }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Follow-ups PATCH failed:", error)
    return jsonError("Unable to update follow-up.", 500)
  }
}
