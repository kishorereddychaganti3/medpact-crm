import { getAdminCookieName, getAdminSupabase, verifyAdminToken } from "../../../../lib/medpact-admin"
import { geocodeAskLocation } from "../../../../lib/ask-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function authorized(request) {
  return verifyAdminToken(request.cookies.get(getAdminCookieName())?.value)
}

export async function GET(request) {
  if (!authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const db = getAdminSupabase()
    const [doctors, hospitals, handoffs] = await Promise.all([
      db.from("doctors").select("id,name,specialty,city,state,current_location,availability_status,ask_public_directory_enabled,ask_public_directory_approved_at").order("name").limit(1000),
      db.from("hospitals").select("id,hospital_name,city,state,status,ask_public_directory_enabled,ask_public_directory_approved_at").order("hospital_name").limit(1000),
      db.from("ask_human_handoffs").select("id,patient_name,phone,preferred_contact_method,city,specialty,provider_type,request_summary,status,notification_status,created_at").order("created_at",{ascending:false}).limit(200)
    ])
    for (const result of [doctors,hospitals,handoffs]) if (result.error) throw result.error
    return Response.json({ doctors: doctors.data || [], hospitals: hospitals.data || [], handoffs: handoffs.data || [] })
  } catch (error) {
    console.error("Ask admin data error:", error?.message || error)
    return Response.json({ error: "Unable to load Ask management data." }, { status: 500 })
  }
}

export async function PATCH(request) {
  if (!authorized(request)) return Response.json({ error: "Unauthorized" }, { status: 401 })
  try {
    const body = await request.json()
    const db = getAdminSupabase()
    if (body.type === "doctor" || body.type === "hospital") {
      const id = Number(body.id)
      if (!Number.isInteger(id) || id <= 0 || typeof body.enabled !== "boolean") return Response.json({ error: "Invalid provider update." }, { status: 400 })
      const table = body.type === "doctor" ? "doctors" : "hospitals"
      const { data: provider, error: lookupError } = await db.from(table).select("city,current_location,state").eq("id", id).single()
      if (lookupError) throw lookupError
      const city = provider.city || provider.current_location || ""
      const point = body.enabled && city ? await geocodeAskLocation(db, `${city}, ${provider.state || ""}, India`) : null
      const payload = {
        ask_public_directory_enabled: body.enabled,
        ask_public_directory_approved_at: body.enabled ? new Date().toISOString() : null,
        ask_public_directory_latitude: point?.latitude ?? null,
        ask_public_directory_longitude: point?.longitude ?? null
      }
      const { error } = await db.from(table).update(payload).eq("id", id)
      if (error) throw error
      return Response.json({ success: true })
    }
    if (body.type === "handoff") {
      const allowed = ["new","assigned","contacted","resolved","closed"]
      if (typeof body.id !== "string" || !allowed.includes(body.status)) return Response.json({ error: "Invalid enquiry update." }, { status: 400 })
      const { error } = await db.from("ask_human_handoffs").update({ status: body.status, updated_at: new Date().toISOString() }).eq("id", body.id)
      if (error) throw error
      return Response.json({ success: true })
    }
    return Response.json({ error: "Unsupported update." }, { status: 400 })
  } catch (error) {
    console.error("Ask admin update error:", error?.message || error)
    return Response.json({ error: "Unable to save this update." }, { status: 500 })
  }
}
