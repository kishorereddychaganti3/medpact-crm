import { getAdminSupabase } from "../../../../lib/outreach-server"
import { getRecruitmentMarketingSession, recruitmentMarketingForbidden } from "../../../../lib/recruitment-marketing-auth"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request) {
  if (!getRecruitmentMarketingSession(request)) return recruitmentMarketingForbidden()
  try {
    const { data, error } = await getAdminSupabase()
      .from("recruitment_marketing_campaigns")
      .select("id,requirement_id,hospital_name,specialty_name,city,state,required_qualification,campaign_status,poster_gender,poster_image_path,poster_generated_at,created_at")
      .not("poster_svg", "is", null)
      .order("poster_generated_at", { ascending: false })
      .limit(100)
    if (error) throw error

    const campaigns = data || []
    const requirementIds = [...new Set(campaigns.map((item) => item.requirement_id).filter(Boolean))]
    let requirementDates = {}

    if (requirementIds.length) {
      const { data: requirements, error: requirementsError } = await getAdminSupabase()
        .from("requirements")
        .select("id,entry_date")
        .in("id", requirementIds)

      if (requirementsError) throw requirementsError
      requirementDates = Object.fromEntries(
        (requirements || []).map((item) => [String(item.id), item.entry_date])
      )
    }

    const posters = campaigns
      .map((item) => ({
        ...item,
        requirement_added_at: requirementDates[String(item.requirement_id)] || null,
      }))
      .sort((a, b) => {
        const dateA = a.requirement_added_at ? new Date(a.requirement_added_at).getTime() : 0
        const dateB = b.requirement_added_at ? new Date(b.requirement_added_at).getTime() : 0
        return dateB - dateA
      })

    return Response.json({ success: true, posters }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Recruitment poster list failed:", error.message)
    return Response.json({ success: false, error: "Unable to load generated posters." }, { status: 500 })
  }
}
