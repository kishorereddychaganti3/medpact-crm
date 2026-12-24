import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  try {
    const params = new URL(request.url).searchParams
    const state = params.get("state") || ""
    const district = params.get("district") || ""
    const page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1)
    const pageSize = Math.min(100, Math.max(10, Number.parseInt(params.get("pageSize") || "25", 10) || 25))

    let query = context.supabase
      .from("national_health_facilities")
      .select("id,facility_name,facility_type,address,city,district,state,website,public_contact_phone,public_contact_email,contact_person_or_office,contact_last_checked_at,ownership_type,bed_capacity,bed_capacity_status,bed_capacity_source_url,national_facility_contacts(id,contact_name,contact_role,contact_phone,contact_email,contact_type,source_url,verification_status,is_primary,notes,last_verified_at)", { count: "exact" })
      .eq("ownership_type", "private")
      .gte("bed_capacity", 50)
      .order("state", { ascending: true })
      .order("district", { ascending: true })
      .order("facility_name", { ascending: true })
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (state) query = query.ilike("state", state)
    if (district) query = query.ilike("district", district)

    const [result, optionsResult] = await Promise.all([
      query,
      context.supabase
        .from("national_health_facilities")
        .select("state,district")
        .eq("ownership_type", "private")
        .gte("bed_capacity", 50)
        .order("state", { ascending: true })
        .order("district", { ascending: true })
    ])

    if (result.error) throw result.error
    if (optionsResult.error) throw optionsResult.error

    const optionRows = optionsResult.data || []
    const states = [...new Set(optionRows.map(row => row.state).filter(Boolean))].sort((a, b) => a.localeCompare(b))
    const districts = [...new Set(optionRows.filter(row => !state || row.state === state).map(row => row.district).filter(Boolean))].sort((a, b) => a.localeCompare(b))
    const data = result.data || []

    return Response.json({
      success: true,
      facilities: data,
      total: result.count || 0,
      page,
      pageSize,
      states,
      districts
    })
  } catch (error) {
    console.error("National hospital directory error:", error)
    return Response.json({ success: false, error: "Unable to load hospital and owner-contact records." }, { status: 500 })
  }
}
