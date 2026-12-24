import "server-only"
import { getRequestSession } from "./outreach-server"

export function getRecruitmentMarketingSession(request) {
  const session = getRequestSession(request)
  if (!session || String(session.username || "").trim().toLowerCase() !== "nagireddy") {
    return null
  }
  return session
}

export function recruitmentMarketingForbidden() {
  return Response.json(
    { success: false, error: "You are not authorized to access Recruitment Marketing." },
    { status: 403, headers: { "Cache-Control": "no-store" } }
  )
}
