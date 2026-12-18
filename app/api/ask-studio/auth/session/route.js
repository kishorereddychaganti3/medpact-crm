import { getStudioSession } from "../../../../../lib/ask-content-studio-auth"
export const dynamic = "force-dynamic"
export async function GET(request) {
  const session = getStudioSession(request)
  if (!session) return Response.json({ authenticated: false }, { status: 401 })
  return Response.json({ authenticated: true, username: session.username, expiresAt: session.expiresAt })
}
