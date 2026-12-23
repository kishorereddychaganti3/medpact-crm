import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  try {
    const params = new URL(request.url).searchParams
    const district = params.get("district") || ""
    let query = context.supabase
      .from("national_health_facilities")
      .select("id,facility_name,facility_type,address,city,district,state,website,public_contact_phone,public_contact_email,contact_person_or_office,contact_last_checked_at,ownership_type,bed_capacity,bed_capacity_status,bed_capacity_source_url,national_facility_contacts(id,contact_name,contact_role,contact_phone,contact_email,contact_type,source_url,verification_status,is_primary,notes,last_verified_at)")
      .eq("ownership_type", "private")
      .gte("bed_capacity", 50)
      .order("district", { ascending: true })
      .order("facility_name", { ascending: true })

    if (district) query = query.ilike("district", district)

    const { data, error } = await query
    if (error) throw error

    return Response.json({
      success: true,
      facilities: data || [],
      total: (data || []).length
    })
  } catch (error) {
    console.error("National hospital directory error:", error)
    return Response.json({ success: false, error: "Unable to load hospital and owner-contact records." }, { status: 500 })
  }
}
