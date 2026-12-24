import { getNationalDoctorContext, safeText } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  const { supabase } = context
  const url = new URL(request.url)
  const search = safeText(url.searchParams.get("search"), 120)
  const phoneAvailability = safeText(url.searchParams.get("phoneAvailability"), 20)
  const emailAvailability = safeText(url.searchParams.get("emailAvailability"), 20)
  const state = safeText(url.searchParams.get("state"), 100)
  const specialty = safeText(url.searchParams.get("specialty"), 120)
  const employment = safeText(url.searchParams.get("employment"), 40)
  const recordType = safeText(url.searchParams.get("recordType"), 40)
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1)
  const pageSize = Math.min(100, Math.max(10, Number.parseInt(url.searchParams.get("pageSize") || "25", 10) || 25))

  try {
    // RLS is intentionally enforced on the national tables. This server route uses
    // the service-role client after validating the Medpact session cookie.
    // Keep contact IDs out of URL filters: large .in()/.not() lists can exceed
    // PostgREST request limits and return HTTP 400.
    const phoneIds = new Set()
    for (let offset = 0; offset < 50000; offset += 1000) {
      const phoneResult = await supabase
        .from("national_doctor_contacts")
        .select("doctor_id")
        .eq("contact_type", "professional_phone")
        .eq("is_professional", true)
        .eq("is_suppressed", false)
        .eq("validation_status", "published")
        .range(offset, offset + 999)

      if (phoneResult.error) throw phoneResult.error
      const rows = phoneResult.data || []
      for (const row of rows) {
        if (row.doctor_id) phoneIds.add(row.doctor_id)
      }
      if (rows.length < 1000) break
    }

    const emailIds = new Set()
    for (let offset = 0; offset < 50000; offset += 1000) {
      const emailResult = await supabase
        .from("national_doctor_contacts")
        .select("doctor_id")
        .eq("contact_type", "professional_email")
        .eq("is_professional", true)
        .eq("is_suppressed", false)
        .eq("validation_status", "published")
        .range(offset, offset + 999)
      if (emailResult.error) throw emailResult.error
      const rows = emailResult.data || []
      for (const row of rows) if (row.doctor_id) emailIds.add(row.doctor_id)
      if (rows.length < 1000) break
    }

    const baseQuery = () => {
      let query = supabase
        .from("national_doctors")
        .select("id,full_name,primary_specialty,specialties,city,district,state,registration_status,employment_status,recruitment_scope,identity_resolution_status,profile_status,confidence_score,last_verified_at,updated_at", { count: "exact" })
        .is("merged_into_doctor_id", null)
        .neq("profile_status", "suppressed")

      if (search) query = query.ilike("full_name", `%${search}%`)
      if (state) query = query.ilike("state", `%${state}%`)
      if (specialty) query = query.ilike("primary_specialty", `%${specialty}%`)
      if (employment) query = query.eq("employment_status", employment)
      if (recordType) query = query.eq("recruitment_scope", recordType)
      return query
    }

    // The current database is a few thousand records. Read in safe 1,000-row
    // pages, then apply the phone-first ordering consistently before pagination.
    const allDoctors = []
    const batchSize = 1000
    for (let offset = 0; offset < 10000; offset += batchSize) {
      const result = await baseQuery()
        .order("updated_at", { ascending: false })
        .range(offset, offset + batchSize - 1)

      if (result.error) throw result.error
      const rows = result.data || []
      allDoctors.push(...rows)
      if (rows.length < batchSize) break
    }

    const filteredDoctors = allDoctors.filter(doctor => {
      if (phoneAvailability === "available" && !phoneIds.has(doctor.id)) return false
      if (phoneAvailability === "unavailable" && phoneIds.has(doctor.id)) return false
      if (emailAvailability === "available" && !emailIds.has(doctor.id)) return false
      if (emailAvailability === "unavailable" && emailIds.has(doctor.id)) return false
      return true
    })

    filteredDoctors.sort((a, b) => {
      const phoneDifference = Number(phoneIds.has(b.id)) - Number(phoneIds.has(a.id))
      if (phoneDifference) return phoneDifference
      return new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime()
    })

    const start = (page - 1) * pageSize
    const doctorRows = filteredDoctors.slice(start, start + pageSize)
    const doctorIds = doctorRows.map(doctor => doctor.id)
    const contactsByDoctor = {}
    const employmentsByDoctor = {}

    if (doctorIds.length) {
      const { data: employmentRows, error: employmentError } = await supabase
        .from("national_doctor_employments")
        .select("doctor_id,facility_name,designation,employment_type,employment_status,city,state,last_verified_at,confidence_score,created_at")
        .in("doctor_id", doctorIds)
        .order("created_at", { ascending: false })

      if (employmentError) throw employmentError

      const statusRank = { current_verified: 0, current_reported: 1, unknown: 2, historical: 3 }
      for (const row of employmentRows || []) {
        if (!employmentsByDoctor[row.doctor_id]) employmentsByDoctor[row.doctor_id] = []
        employmentsByDoctor[row.doctor_id].push(row)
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
        .eq("validation_status", "published")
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
      total: filteredDoctors.length,
      phoneAvailable: phoneIds.size,
      emailAvailable: emailIds.size,
      page,
      pageSize
    })
  } catch (error) {
    console.error("National Doctor search error:", {
      message: error?.message,
      details: error?.details,
      hint: error?.hint,
      code: error?.code
    })
    return Response.json({ success: false, error: "Unable to search national doctor records." }, { status: 500 })
  }
}
