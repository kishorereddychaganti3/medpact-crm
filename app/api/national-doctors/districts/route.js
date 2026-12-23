import { getNationalDoctorContext } from "../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

export async function GET(request) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response

  try {
    const { data, error } = await context.supabase
      .from("national_district_coverage_summary")
      .select("*")
      .order("state", { ascending: true })
      .order("district", { ascending: true })

    if (error) throw error

    return Response.json({
      success: true,
      districts: data || [],
      total: (data || []).length
    })
  } catch (error) {
    console.error("National district coverage error:", error)
    return Response.json({ success: false, error: "Unable to load district coverage." }, { status: 500 })
  }
}
