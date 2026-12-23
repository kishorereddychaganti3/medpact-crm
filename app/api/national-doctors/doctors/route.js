import { getNationalDoctorContext, safeText } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  const url = new URL(request.url)
  const search = safeText(url.searchParams.get("search"), 120)
  const state = safeText(url.searchParams.get("state"), 100)
  const specialty = safeText(url.searchParams.get("specialty"), 120)
  const employment = safeText(url.searchParams.get("employment"), 40)
  const recruitmentScope = safeText(url.searchParams.get("scope"), 40)
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1)
  const pageSize = Math.min(100, Math.max(10, Number.parseInt(url.searchParams.get("pageSize") || "25", 10) || 25))

  try {
    let query = supabase
      .from("national_doctors")
      .select("id,full_name,primary_specialty,specialties,city,district,state,registration_status,employment_status,recruitment_scope,identity_resolution_status,profile_status,confidence_score,last_verified_at,updated_at", { count: "exact" })
      .is("merged_into_doctor_id", null)
      .neq("profile_status", "suppressed")
      .order("updated_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (search) query = query.ilike("full_name", `%${search}%`)
    if (state) query = query.ilike("state", `%${state}%`)
    if (specialty) query = query.ilike("primary_specialty", `%${specialty}%`)
    if (employment) query = query.eq("employment_status", employment)
    if (recruitmentScope) query = query.eq("recruitment_scope", recruitmentScope)

    const { data, count, error } = await query
    if (error) throw error

    const doctorRows = data || []
    const doctorIds = doctorRows.map(doctor => doctor.id)
    let contactsByDoctor = {}
    let employmentsByDoctor = {}

    if (doctorIds.length) {
      const { data: employmentRows, error: employmentError } = await supabase
        .from("national_doctor_employments")
        .select("doctor_id,facility_name,designation,employment_type,employment_status,city,state,last_verified_at,confidence_score,created_at")
        .in("doctor_id", doctorIds)
        .order("created_at", { ascending: false })

      if (employmentError) throw employmentError

      const statusRank = { current_verified: 0, current_reported: 1, unknown: 2, historical: 3 }
      for (const employmentRow of employmentRows || []) {
        if (!employmentsByDoctor[employmentRow.doctor_id]) employmentsByDoctor[employmentRow.doctor_id] = []
        employmentsByDoctor[employmentRow.doctor_id].push(employmentRow)
      }
      for (const rows of Object.values(employmentsByDoctor)) {
        rows.sort((a, b) => (statusRank[a.employment_status] ?? 4) - (statusRank[b.employment_status] ?? 4))
      }
      const { data: contactRows, error: contactError } = await supabase
        .from("national_doctor_contacts")
        .select("doctor_id,contact_type,contact_value,validation_status,last_checked_at")
        .in("doctor_id", doctorIds)
        .eq("is_professional", true)
        .eq("is_suppressed", false)
        .in("contact_type", ["professional_phone", "professional_email"])
        .order("created_at", { ascending: true })

      if (contactError) throw contactError

      for (const contact of contactRows || []) {
        if (!contactsByDoctor[contact.doctor_id]) {
          contactsByDoctor[contact.doctor_id] = { phones: [], emails: [] }
        }
        const target = contact.contact_type === "professional_phone"
          ? contactsByDoctor[contact.doctor_id].phones
          : contactsByDoctor[contact.doctor_id].emails
        if (contact.contact_value && !target.includes(contact.contact_value)) {
          target.push(contact.contact_value)
        }
      }
    }

    return Response.json({
      success: true,
      doctors: doctorRows.map(doctor => ({
        ...doctor,
        professional_phones: contactsByDoctor[doctor.id]?.phones || [],
        professional_emails: contactsByDoctor[doctor.id]?.emails || [],
        employments: employmentsByDoctor[doctor.id] || [],
        current_employment: employmentsByDoctor[doctor.id]?.[0] || null
      })),
      total: count || 0,
      page,
      pageSize
    })
  } catch (error) {
    console.error("National Doctor search error:", error)
    return Response.json({ success: false, error: "Unable to search national doctor records." }, { status: 500 })
  }
}
