import crypto from "node:crypto"
import { createStudioSession, studioCookieOptions, sameOriginRequest, getStudioSupabase } from "../../../../../lib/ask-content-studio-auth"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ""))
  const b = Buffer.from(String(right || ""))
  return a.length === b.length && a.length > 0 && crypto.timingSafeEqual(a, b)
}

function getClientIp(request) {
  const realIp = request.headers.get("x-real-ip")
  if (realIp) return realIp.trim().slice(0, 100)
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) return forwarded.split(",")[0].trim().slice(0, 100)
  return "unknown"
}

function makeFingerprint(secret, value) {
  return crypto.createHmac("sha256", secret).update(value).digest("hex")
}

async function updateRateLimit(db, fingerprint, rpcName) {
  const { data, error } = await db.rpc(rpcName, { p_fingerprint: fingerprint })
  if (error) throw error
  return data
}

export async function POST(request) {
  try {
    if (!sameOriginRequest(request)) {
      return Response.json({ success: false, error: "Request origin could not be verified." }, { status: 403 })
    }

    const expectedUsername = process.env.MEDPACT_CONTENT_STUDIO_USERNAME
    const expectedPassword = process.env.MEDPACT_CONTENT_STUDIO_PASSWORD
    const signingSecret = process.env.MEDPACT_CONTENT_STUDIO_SECRET
    if (!expectedUsername || !expectedPassword || !signingSecret || signingSecret.length < 32) {
      return Response.json({ success: false, error: "Content Studio sign-in is not configured. Ask the administrator to check its environment variables." }, { status: 503 })
    }

    const body = await request.json()
    const username = typeof body.username === "string" ? body.username.trim().slice(0, 160) : ""
    const password = typeof body.password === "string" ? body.password.slice(0, 512) : ""
    const usernameMatches = safeEqual(username.toLowerCase(), expectedUsername.trim().toLowerCase())
    const passwordMatches = safeEqual(password, expectedPassword)
    const db = getStudioSupabase()
    const ipFingerprint = makeFingerprint(signingSecret, `ip:${getClientIp(request)}`)
    const identityFingerprint = makeFingerprint(signingSecret, `identity:${getClientIp(request)}:${username.toLowerCase()}`)

    if (!usernameMatches || !passwordMatches) {
      // Both IP-wide and per-username/IP buckets are incremented atomically in Postgres.
      // Fail closed if the persistent limiter cannot be reached.
      const [ipAllowed, identityAllowed] = await Promise.all([
        updateRateLimit(db, ipFingerprint, "record_ask_content_login_failure"),
        updateRateLimit(db, identityFingerprint, "record_ask_content_login_failure")
      ])
      if (!ipAllowed || !identityAllowed) {
        return Response.json({ success: false, error: "Too many unsuccessful sign-in attempts. Please wait 15 minutes before trying again." }, {
          status: 429,
          headers: { "Retry-After": "900" }
        })
      }
      return Response.json({ success: false, error: "The username or password is incorrect." }, { status: 401 })
    }

    await Promise.all([
      db.rpc("clear_ask_content_login_failures", { p_fingerprint: ipFingerprint }),
      db.rpc("clear_ask_content_login_failures", { p_fingerprint: identityFingerprint })
    ])

    const response = Response.json({ success: true, username: expectedUsername.trim() })
    response.headers.append("Set-Cookie", `${studioCookieOptions().name}=${encodeURIComponent(createStudioSession(expectedUsername))}; HttpOnly; Path=/; SameSite=Strict; Max-Age=${studioCookieOptions().maxAge}${process.env.NODE_ENV === "production" ? "; Secure" : ""}`)
    return response
  } catch (error) {
    console.error("Content Studio login error:", error?.message || "unknown")
    return Response.json({ success: false, error: "Unable to sign in securely right now. Please try again shortly." }, { status: 503 })
  }
}
