import crypto from "node:crypto"
import { createStudioSession, studioCookieOptions, sameOriginRequest } from "../../../../../lib/ask-content-studio-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ""))
  const b = Buffer.from(String(right || ""))
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b)
}

export async function POST(request) {
  try {
    if (!sameOriginRequest(request)) {
      return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
    }

    const expectedUsername = process.env.MEDPACT_CONTENT_STUDIO_USERNAME
    const expectedPassword = process.env.MEDPACT_CONTENT_STUDIO_PASSWORD
    if (!expectedUsername || !expectedPassword) {
      return Response.json({ success: false, error: "Content Studio sign-in is not configured. Ask the administrator to add its environment variables." }, { status: 503 })
    }

    const body = await request.json()
    const username = typeof body.username === "string" ? body.username.trim() : ""
    const password = typeof body.password === "string" ? body.password : ""

    if (!safeEqual(username.toLowerCase(), expectedUsername.trim().toLowerCase()) || !safeEqual(password, expectedPassword)) {
      return Response.json({ success: false, error: "The username or password is incorrect." }, { status: 401 })
    }

    const response = Response.json({ success: true, username: expectedUsername.trim() })
    response.headers.append("Set-Cookie", `${studioCookieOptions().name}=${encodeURIComponent(createStudioSession(expectedUsername))}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${studioCookieOptions().maxAge}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`)
    return response
  } catch (error) {
    console.error("Content Studio login error:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to sign in right now." }, { status: 500 })
  }
}
