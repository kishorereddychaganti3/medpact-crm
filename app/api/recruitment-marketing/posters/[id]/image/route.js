import { getAdminSupabase } from "../../../../../../lib/outreach-server"
import { getRecruitmentMarketingSession, recruitmentMarketingForbidden } from "../../../../../../lib/recruitment-marketing-auth"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function GET(request, context) {
  if (!getRecruitmentMarketingSession(request)) return recruitmentMarketingForbidden()
  try {
    const { id } = await context.params
    const { data, error } = await getAdminSupabase()
      .from("recruitment_marketing_campaigns")
      .select("poster_svg")
      .eq("id", id)
      .maybeSingle()
    if (error) throw error
    if (!data?.poster_svg) return new Response("Poster not found", { status: 404 })

    // Make the SVG scale to the containing viewport instead of rendering at
    // its 1080px intrinsic dimensions and creating nested scrollbars.
    const responsiveSvg = data.poster_svg
      .replace('<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="1080" height="1080" viewBox="0 0 1080 1080">', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="100%" height="100%" viewBox="0 0 1080 1080" preserveAspectRatio="xMidYMid meet">')

    return new Response(responsiveSvg, {
      headers: {
        "Content-Type": "image/svg+xml; charset=utf-8",
        "Cache-Control": "private, no-store, max-age=0",
        "X-Content-Type-Options": "nosniff",
      },
    })
  } catch (error) {
    console.error("Recruitment poster image failed:", error.message)
    return new Response("Unable to load poster", { status: 500 })
  }
}
