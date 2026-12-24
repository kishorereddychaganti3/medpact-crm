import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  try {
    const params = new URL(request.url).searchParams
    const page = Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1)
    const pageSize = Math.min(100, Math.max(10, Number.parseInt(params.get("pageSize") || "25", 10) || 25))
    const { data, error, count } = await context.supabase
      .from("national_medical_institutions")
      .select("id,institution_name,institution_type,university_name,city,district,state,website,ownership_type,institution_status,address,public_phone,public_email,college_category,nmc_recognition_status,departments,last_checked_at", { count: "exact" })
      .order("state", { ascending: true })
      .order("district", { ascending: true })
      .order("institution_name", { ascending: true })
      .range((page - 1) * pageSize, page * pageSize - 1)

    if (error) throw error

    return Response.json({
      success: true,
      colleges: data || [],
      total: count || 0,
      page,
      pageSize
    })
  } catch (error) {
    console.error("National medical college directory error:", error)
    return Response.json({ success: false, error: "Unable to load medical college records." }, { status: 500 })
  }
}
