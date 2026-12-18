import { getStudioSupabase, requireStudioAuth, sameOriginRequest } from "../../../../lib/ask-content-studio-auth"
export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  try {
    const { data, error } = await getStudioSupabase().from("ask_content_scripts").select("*,ask_content_characters(id,name,role,status)").order("updated_at", { ascending: false }).limit(100)
    if (error) throw error
    const scripts = await Promise.all((data || []).map(async (script) => {
      const scenes = Array.isArray(script.scenes) ? await Promise.all(script.scenes.map(async (scene) => {
        if (!scene?.generated_image_path) return scene
        const { data: signed } = await getStudioSupabase().storage.from("ask-content-scenes").createSignedUrl(scene.generated_image_path, 60 * 60)
        return { ...scene, generated_image_url: signed?.signedUrl || null }
      })) : []
      return { ...script, scenes }
    }))
    return Response.json({ success: true, scripts })
  } catch (error) {
    console.error("Content scripts GET:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to load scripts. Check that the Content Studio migration is applied." }, { status: 503 })
  }
}

export async function PATCH(request) {
  const auth = requireStudioAuth(request)
  if (auth.error) return auth.error
  if (!sameOriginRequest(request)) return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
  try {
    const body = await request.json()
    if (!body.id) return Response.json({ success: false, error: "Script ID is required." }, { status: 400 })
    const db = getStudioSupabase()
    const { data: current, error: readError } = await db.from("ask_content_scripts").select("*").eq("id", body.id).single()
    if (readError || !current) return Response.json({ success: false, error: "Script not found." }, { status: 404 })

    const allowedStatuses = ["draft", "in_review", "approved", "rejected", "archived"]
    const nextStatus = allowedStatuses.includes(body.status) ? body.status : current.status
    const editable = {
      title: typeof body.title === "string" ? body.title.trim().slice(0, 220) : current.title,
      hook: typeof body.hook === "string" ? body.hook.slice(0, 1200) : current.hook,
      narration: typeof body.narration === "string" ? body.narration.slice(0, 20000) : current.narration,
      scenes: Array.isArray(body.scenes) ? body.scenes.slice(0, 40).map((scene) => {
        if (!scene || typeof scene !== "object" || Array.isArray(scene)) return scene
        const { generated_image_url, ...storedScene } = scene
        return storedScene
      }) : current.scenes,
      call_to_action: typeof body.call_to_action === "string" ? body.call_to_action.slice(0, 1200) : current.call_to_action,
      medical_review_notes: typeof body.medical_review_notes === "string" ? body.medical_review_notes.slice(0, 5000) : current.medical_review_notes,
      character_id: body.character_id === null || typeof body.character_id === "string" ? body.character_id : current.character_id,
      character_ids: Array.isArray(body.character_ids) ? [...new Set(body.character_ids.filter(id => typeof id === "string" && /^[0-9a-f-]{36}$/i.test(id)))].slice(0, 5) : (current.character_ids || []),
      status: nextStatus,
      version: current.version + 1,
      updated_by: auth.session.username,
      updated_at: new Date().toISOString(),
      approved_by: nextStatus === "approved" ? auth.session.username : null,
      approved_at: nextStatus === "approved" ? new Date().toISOString() : null
    }
    if (!editable.title) return Response.json({ success: false, error: "Script title cannot be empty." }, { status: 400 })
    const snapshot = { ...current, ...editable }
    const { data: saved, error } = await db.from("ask_content_scripts").update(editable).eq("id", body.id).select("*").single()
    if (error) throw error

    const changeNote = typeof body.changeNote === "string" ? body.changeNote.slice(0, 500) : "Script updated"
    const { error: versionError } = await db.from("ask_content_script_versions").insert({
      script_id: saved.id, version: saved.version, snapshot, changed_by: auth.session.username, change_note: changeNote
    })
    if (versionError) throw versionError

    if (body.status && body.status !== current.status) {
      const action = nextStatus === "approved" ? "approved" : nextStatus === "rejected" ? "rejected" : nextStatus === "in_review" ? "submitted" : "reopened"
      const { error: auditError } = await db.from("ask_content_approvals").insert({
        script_id: saved.id, action, notes: body.reviewNotes || null, actor: auth.session.username
      })
      if (auditError) throw auditError
    }
    return Response.json({ success: true, script: saved })
  } catch (error) {
    console.error("Content script update:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to update this script." }, { status: 500 })
  }
}
