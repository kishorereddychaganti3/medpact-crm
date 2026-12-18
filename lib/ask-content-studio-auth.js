import "server-only"
import crypto from "node:crypto"
import { createClient } from "@supabase/supabase-js"

const COOKIE_NAME = "medpact_content_studio"
const SESSION_SECONDS = 8 * 60 * 60

function getSecret() {
  const value = process.env.MEDPACT_CONTENT_STUDIO_SECRET
  if (!value || value.length < 32) {
    throw new Error("MEDPACT_CONTENT_STUDIO_SECRET must be at least 32 characters.")
  }
  return value
}

function sign(value) {
  return crypto.createHmac("sha256", getSecret()).update(value).digest("base64url")
}

export function createStudioSession(username) {
  const payload = Buffer.from(JSON.stringify({
    username: String(username).trim().toLowerCase(),
    exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS,
    nonce: crypto.randomBytes(12).toString("hex")
  })).toString("base64url")
  return `${payload}.${sign(payload)}`
}

export function verifyStudioSession(token) {
  try {
    if (!token || typeof token !== "string") return null
    const parts = token.split(".")
    if (parts.length !== 2) return null
    const [payload, signature] = parts
    const expected = sign(payload)
    const a = Buffer.from(signature)
    const b = Buffer.from(expected)
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null
    const decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"))
    if (!decoded.username || !decoded.exp || decoded.exp <= Math.floor(Date.now() / 1000)) return null
    return { username: decoded.username, expiresAt: decoded.exp }
  } catch {
    return null
  }
}

export function getStudioSession(request) {
  const cookieHeader = request.headers.get("cookie") || ""
  const match = cookieHeader.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]+)`))
  if (!match) return null
  try { return verifyStudioSession(decodeURIComponent(match[1])) } catch { return null }
}

export function studioCookieOptions() {
  return {
    name: COOKIE_NAME,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_SECONDS
  }
}

export function requireStudioAuth(request) {
  const session = getStudioSession(request)
  if (!session) return { error: Response.json({ success: false, error: "Please sign in to the Content Studio." }, { status: 401 }) }
  return { session }
}

export function getStudioSupabase() {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Missing Supabase server configuration for Content Studio.")
  return createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
}

export function sameOriginRequest(request) {
  const origin = request.headers.get("origin")
  if (!origin) return false
  try {
    return new URL(origin).host === request.headers.get("host")
  } catch {
    return false
  }
}

export function jsonStudioError(message, status = 400) {
  return Response.json({ success: false, error: message }, { status })
}
