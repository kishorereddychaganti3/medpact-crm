import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  try {
    const { data, error } = await getStudioSupabase().from("ask_content_topics").select("*").order("created_at", { ascending: false }).limit(100)
    if (error) throw error
    return Response.json({ success: true, topics: data || [] })
  } catch (error) {
    console.error("Content topics GET:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to load topics. Check that the Content Studio migration is applied." }, { status: 503 })
  }
}

export async function PATCH(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
  try {
    const body = await request.json()
    if (!body.id || !["selected", "archived", "suggested"].includes(body.status)) return Response.json({ success: false, error: "A valid topic and status are required." }, { status: 400 })
    const { data, error } = await getStudioSupabase().from("ask_content_topics").update({ status: body.status, updated_at: new Date().toISOString() }).eq("id", body.id).select("*").single()
    if (error) throw error
    return Response.json({ success: true, topic: data })
  } catch (error) {
    console.error("Content topic update:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to update this topic." }, { status: 500 })
  }
}
