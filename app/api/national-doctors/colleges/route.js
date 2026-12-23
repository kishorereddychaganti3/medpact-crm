import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  try {
    const { data, error } = await context.supabase
      .from("national_medical_institutions")
      .select("id,institution_name,institution_type,university_name,city,district,state,website,ownership_type,institution_status,address,public_phone,public_email,college_category,nmc_recognition_status,departments,last_checked_at")
      .order("state", { ascending: true })
      .order("district", { ascending: true })
      .order("institution_name", { ascending: true })

    if (error) throw error

    return Response.json({
      success: true,
      colleges: data || [],
      total: (data || []).length
    })
  } catch (error) {
    console.error("National medical college directory error:", error)
    return Response.json({ success: false, error: "Unable to load medical college records." }, { status: 500 })
  }
}
