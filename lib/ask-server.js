import "server-only"
import { createClient } from "@supabase/supabase-js"

let adminClient
export function getAskAdminSupabase() {
  if (adminClient) return adminClient
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error("Medpact Ask server database configuration is missing.")
  adminClient = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } })
  return adminClient
}

export async function getAskUser(request) {
  const header = request.headers.get("authorization") || ""
  const match = header.match(/^Bearer\s+(.+)$/i)
  if (!match) return null
  try {
    const { data, error } = await getAskAdminSupabase().auth.getUser(match[1])
    if (error || !data?.user) return null
    return data.user
  } catch {
    return null
  }
}

export function normalizeAskLocation(value) {
  return String(value || "").toLowerCase().normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^\\p{L}\\p{N}]+/gu, " ").trim()
}

export function haversineAskKm(a, b) {
  const rad = value => value * Math.PI / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLon = rad(b.longitude - a.longitude)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}

export async function geocodeAskLocation(db, value) {
  const key = normalizeAskLocation(value)
  if (!key) return null
  const { data: cached } = await db.from("medpact_location_geocode_cache")
    .select("latitude,longitude,display_name").eq("normalized_location", key).maybeSingle()
  if (cached && Number.isFinite(Number(cached.latitude)) && Number.isFinite(Number(cached.longitude))) {
    return { latitude: Number(cached.latitude), longitude: Number(cached.longitude) }
  }
  try {
    const url = new URL("https://nominatim.openstreetmap.org/search")
    url.searchParams.set("format", "jsonv2")
    url.searchParams.set("limit", "1")
    url.searchParams.set("countrycodes", "in")
    url.searchParams.set("q", value)
    const response = await fetch(url, {
      headers: { "User-Agent": "MedpactAsk/1.0 (healthcare provider discovery)" },
      signal: AbortSignal.timeout(5000),
      cache: "no-store"
    })
    if (!response.ok) return null
    const rows = await response.json()
    if (!rows?.[0]) return null
    const point = { latitude: Number(rows[0].lat), longitude: Number(rows[0].lon) }
    if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return null
    await db.from("medpact_location_geocode_cache").upsert({
      normalized_location: key,
      latitude: point.latitude,
      longitude: point.longitude,
      display_name: rows[0].display_name || value,
      provider: "OpenStreetMap Nominatim",
      geocoded_at: new Date().toISOString()
    }, { onConflict: "normalized_location" })
    return point
  } catch {
    return null
  }
}
