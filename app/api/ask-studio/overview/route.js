import { getStudioSupabase, requireStudioAuth } from "../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  try {
    const db = getStudioSupabase()
    const [topics, drafts, approved, characters] = await Promise.all([
      db.from("ask_content_topics").select("id", { count: "exact", head: true }).neq("status", "archived"),
      db.from("ask_content_scripts").select("id", { count: "exact", head: true }).in("status", ["draft", "in_review", "rejected"]),
      db.from("ask_content_scripts").select("id", { count: "exact", head: true }).eq("status", "approved"),
      db.from("ask_content_characters").select("id", { count: "exact", head: true }).neq("status", "archived")
    ])
    const error = topics.error || drafts.error || approved.error || characters.error
    if (error) throw error
    return Response.json({
      success: true,
      stats: {
        topics: topics.count || 0,
        drafts: drafts.count || 0,
        approved: approved.count || 0,
        characters: characters.count || 0
      }
    })
  } catch (error) {
    console.error("Content Studio overview:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to load Content Studio overview. Confirm the database migration has been applied." }, { status: 503 })
  }
}
