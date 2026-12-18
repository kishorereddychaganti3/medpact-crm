import { getStudioSupabase, requireStudioAuth } from "../../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  const scriptId = new URL(request.url).searchParams.get("scriptId")
  if (!scriptId) return Response.json({ success: false, error: "Script ID is required." }, { status: 400 })
  try {
    const db = getStudioSupabase()
    const [versions, approvals] = await Promise.all([
      db.from("ask_content_script_versions").select("id,version,changed_by,change_note,created_at").eq("script_id", scriptId).order("version", { ascending: false }),
      db.from("ask_content_approvals").select("id,action,notes,actor,created_at").eq("script_id", scriptId).order("created_at", { ascending: false })
    ])
    if (versions.error) throw versions.error
    if (approvals.error) throw approvals.error
    return Response.json({ success: true, versions: versions.data || [], approvals: approvals.data || [] })
  } catch (error) {
    console.error("Content script history:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to load script history." }, { status: 500 })
  }
}
