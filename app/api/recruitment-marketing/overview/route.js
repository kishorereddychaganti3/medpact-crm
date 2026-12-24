import { getAdminSupabase } from "../../../../lib/outreach-server"
import { getRecruitmentMarketingSession, recruitmentMarketingForbidden } from "../../../../lib/recruitment-marketing-auth"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request) {
  const session = getRecruitmentMarketingSession(request)
  if (!session) return recruitmentMarketingForbidden()

  try {
    const supabase = getAdminSupabase()
    const [campaignsResult, postsResult, recentResult] = await Promise.all([
      supabase.from("recruitment_marketing_campaigns").select("id,campaign_status,poster_generated_at", { count: "exact" }),
      supabase.from("recruitment_marketing_posts").select("id,post_status,platform", { count: "exact" }),
      supabase
        .from("recruitment_marketing_campaigns")
        .select("id,requirement_id,hospital_name,specialty_name,city,state,campaign_status,created_at")
        .order("created_at", { ascending: false })
        .limit(8),
    ])

    if (campaignsResult.error) throw campaignsResult.error
    if (postsResult.error) throw postsResult.error
    if (recentResult.error) throw recentResult.error

    const campaigns = campaignsResult.data || []
    const posts = postsResult.data || []
    const byStatus = (rows, key, value) => rows.filter((row) => row[key] === value).length

    return Response.json({
      success: true,
      counts: {
        campaigns: campaignsResult.count || 0,
        posters: campaigns.filter((row) => Boolean(row.poster_generated_at)).length,
        published: byStatus(posts, "post_status", "published"),
        attention: campaigns.filter((row) => ["failed", "partially_published"].includes(row.campaign_status)).length
          + byStatus(posts, "post_status", "failed"),
        awaitingCreative: byStatus(campaigns, "campaign_status", "awaiting_creative"),
        queued: byStatus(campaigns, "campaign_status", "queued"),
      },
      recentCampaigns: recentResult.data || [],
    }, { headers: { "Cache-Control": "no-store" } })
  } catch (error) {
    console.error("Recruitment Marketing overview failed:", error.message)
    return Response.json({ success: false, error: "Unable to load marketing overview." }, { status: 500 })
  }
}
