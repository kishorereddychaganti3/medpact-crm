import { getNationalDoctorContext, jsonFailure, safeText } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const SOURCE_TYPES = ["national_register","state_council","medical_college","hospital","facility_registry","professional_association","public_directory","licensed_provider","other"]
const ACCESS_METHODS = ["official_api","permitted_export","public_page_review","licensed_dataset","manual_review"]

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  const params = new URL(request.url).searchParams
  const page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1)
  const pageSize = Math.min(100, Math.max(10, Number.parseInt(params.get("pageSize") || "25", 10) || 25))
  const search = params.get("search") || ""
  const state = params.get("state") || ""
  const sourceType = params.get("sourceType") || ""
  const accessMethod = params.get("accessMethod") || ""
  const status = params.get("status") || ""
  let query = await supabase
    .from("national_doctor_sources")
    .from("national_doctor_sources")
    .select("id,source_name,source_type,base_url,state,access_method,collection_status,last_checked_at,next_check_at,created_at", { count: "exact" })
  if (search) query = query.ilike("source_name", `%${search}%`)
  if (state) query = query.ilike("state", `%${state}%`)
  if (sourceType) query = query.eq("source_type", sourceType)
  if (accessMethod) query = query.eq("access_method", accessMethod)
  if (status) query = query.eq("collection_status", status)
  const { data, error, count } = await query.order("source_name", { ascending: true }).range((page - 1) * pageSize, page * pageSize - 1)

  if (error) {
    console.error("National Doctor sources error:", error)
    return jsonFailure("Unable to load source registry.", 500)
  }

  return Response.json({ success: true, sources: data || [], total: count || 0, page, pageSize })
}

export async function POST(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase, session } = context
  try {
    const body = await request.json()
    const sourceName = safeText(body.source_name, 180)
    const baseUrl = safeText(body.base_url, 1000)
    const sourceType = safeText(body.source_type, 50)
    const accessMethod = safeText(body.access_method || "manual_review", 50)
    const state = safeText(body.state, 100) || null
    const notes = safeText(body.collection_notes, 2000) || null

    if (!sourceName || !baseUrl) return jsonFailure("Source name and website URL are required.")
    if (!SOURCE_TYPES.includes(sourceType)) return jsonFailure("Choose a valid source type.")
    if (!ACCESS_METHODS.includes(accessMethod)) return jsonFailure("Choose a valid access method.")

    let parsed
    try { parsed = new URL(baseUrl) } catch { return jsonFailure("Enter a valid website URL.") }
    if (!["http:", "https:"].includes(parsed.protocol)) return jsonFailure("Only HTTP and HTTPS source URLs are allowed.")

    const { data, error } = await supabase
      .from("national_doctor_sources")
      .insert({
        source_name: sourceName,
        source_type: sourceType,
        base_url: parsed.toString(),
        state,
        access_method: accessMethod,
        collection_status: "planned",
        collection_notes: notes
      })
      .select("id,source_name,source_type,base_url,state,access_method,collection_status,created_at")
      .single()

    if (error) {
      if (error.code === "23505") return jsonFailure("This source URL is already registered.")
      throw error
    }

    await supabase.from("national_doctor_audit_logs").insert({
      actor_username: session.username,
      action: "source_created",
      entity_type: "source",
      entity_id: data.id,
      details: { source_name: sourceName, source_type: sourceType, base_url: parsed.toString() }
    })

    return Response.json({ success: true, source: data }, { status: 201 })
  } catch (error) {
    console.error("National Doctor source create error:", error)
    return jsonFailure("Unable to add source.", 500)
  }
}
