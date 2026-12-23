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
  const page = Math.max(1, Number.parseInt(url.searchParams.get("page") || "1", 10) || 1)
  const pageSize = Math.min(100, Math.max(10, Number.parseInt(url.searchParams.get("pageSize") || "25", 10) || 25))

  try {
    let query = supabase
      .from("national_doctors")
      .select("id,full_name,primary_specialty,specialties,city,district,state,registration_status,employment_status,profile_status,confidence_score,last_verified_at,updated_at", { count: "exact" })
      .order("updated_at", { ascending: false })
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (search) query = query.ilike("full_name", `%${search}%`)
    if (state) query = query.ilike("state", `%${state}%`)
    if (specialty) query = query.ilike("primary_specialty", `%${specialty}%`)
    if (employment) query = query.eq("employment_status", employment)

    const { data, count, error } = await query
    if (error) throw error

    return Response.json({
      success: true,
      doctors: data || [],
      total: count || 0,
      page,
      pageSize
    })
  } catch (error) {
    console.error("National Doctor search error:", error)
    return Response.json({ success: false, error: "Unable to search national doctor records." }, { status: 500 })
  }
}
