import { getRecruitmentMarketingSession, recruitmentMarketingForbidden } from "../../../../lib/recruitment-marketing-auth"

export const dynamic = "force-dynamic"

export async function GET(request) {
  const session = getRecruitmentMarketingSession(request)
  if (!session) return recruitmentMarketingForbidden()
  return Response.json(
    { success: true, username: session.username, module: "recruitment-marketing" },
    { headers: { "Cache-Control": "no-store" } }
  )
}
