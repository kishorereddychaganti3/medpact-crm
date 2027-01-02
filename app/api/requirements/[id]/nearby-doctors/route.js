import { getNationalDoctorContext, safeText } from "../../../../../lib/national-doctors-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

function normalize(value) {
  return String(value || "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim()
}
function phoneKey(value) {
  return String(value || "").replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "")
}
function isNationwide(value) {
  const text = normalize(value)
  return /\b(anywhere|all india|pan india|any state|whole india|across india)\b/.test(text)
}
function haversineKm(a, b) {
  const rad = value => value * Math.PI / 180
  const dLat = rad(b.latitude - a.latitude)
  const dLon = rad(b.longitude - a.longitude)
  const lat1 = rad(a.latitude)
  const lat2 = rad(b.latitude)
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2
  return 6371.0088 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h))
}
function locationText(city, district, state) {
  return [city, district, state, "India"].filter(Boolean).join(", ")
}
async function geocode(supabase, value) {
  const key = normalize(value)
  if (!key) return null
  const cached = await supabase.from("medpact_location_geocode_cache")
    .select("latitude,longitude,display_name").eq("normalized_location", key).maybeSingle()
  if (cached.data) return cached.data
  try {
    const url = new URL("https://nominatim.openstreetmap.org/search")
    url.searchParams.set("format", "jsonv2")
    url.searchParams.set("limit", "1")
    url.searchParams.set("countrycodes", "in")
    url.searchParams.set("q", value)
    const response = await fetch(url, {
      headers: { "User-Agent": "MedpactRecruitmentCRM/1.0 (location matching)" },
      signal: AbortSignal.timeout(5000),
      cache: "no-store"
    })
    if (!response.ok) return null
    const rows = await response.json()
    if (!rows?.[0]) return null
    const point = {
      latitude: Number(rows[0].lat),
      longitude: Number(rows[0].lon),
      display_name: rows[0].display_name || value
    }
    if (!Number.isFinite(point.latitude) || !Number.isFinite(point.longitude)) return null
    await supabase.from("medpact_location_geocode_cache").upsert({
      normalized_location: key,
      latitude: point.latitude,
      longitude: point.longitude,
      display_name: point.display_name,
      provider: "OpenStreetMap Nominatim",
      geocoded_at: new Date().toISOString()
    }, { onConflict: "normalized_location" })
    return point
  } catch {
    return null
  }
}

async function loadPaged(queryFactory, pageSize = 1000, maxRows = 20000) {
  const rows = []
  for (let offset = 0; offset < maxRows; offset += pageSize) {
    const result = await queryFactory().range(offset, offset + pageSize - 1)
    if (result.error) throw result.error
    rows.push(...(result.data || []))
    if ((result.data || []).length < pageSize) break
  }
  return rows
}

export async function GET(request, { params }) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response
  const { supabase } = context
  const { id } = await params
  const radius = Math.min(100, Math.max(1, Number(new URL(request.url).searchParams.get("radius") || 50)))

  try {
    const { data: req, error: reqError } = await supabase
      .from("requirements")
      .select("id,city,state,location,specialty_id,specialties(name)")
      .eq("id", id)
      .single()
    if (reqError || !req) return Response.json({ success: false, error: "Requirement not found." }, { status: 404 })

    const specialty = req.specialties?.name || ""
    const requirementPlace = locationText(req.city || req.location, null, req.state)
    const requirementPoint = await geocode(supabase, requirementPlace)

    // Laparoscopy is a procedure commonly performed by appropriately trained
    // General Surgery doctors. Include General Surgery profiles as additional
    // potential matches when the requirement is for Laparoscopy.
    const isLaparoscopyRequirement = /laparoscop/i.test(specialty)
    const crmSelect = "id,name,specialty,specialty_id,qualification,experience_years,current_location,preferred_location,city,state,phone,email,availability_status"
    const crmQueries = [
      supabase.from("doctors").select(crmSelect).eq("specialty_id", req.specialty_id)
    ]
    if (isLaparoscopyRequirement) {
      crmQueries.push(
        supabase.from("doctors").select(crmSelect)
          .or("specialty.ilike.%general surgery%,specialty.ilike.%general surgeon%,qualification.ilike.%general surgery%,qualification.ilike.%general surgeon%")
      )
    }
    const crmResults = await Promise.all(crmQueries)
    for (const result of crmResults) if (result.error) throw result.error
    const crmDoctorsById = new Map()
    for (const result of crmResults) {
      for (const doctor of result.data || []) crmDoctorsById.set(String(doctor.id), doctor)
    }
    const crmDoctors = [...crmDoctorsById.values()]

    const nationalRows = await loadPaged(() => supabase.from("national_doctors")
      .select("id,full_name,primary_specialty,specialties,experience_years,city,district,state,employment_status,profile_status,identity_resolution_status,merged_into_doctor_id")
      .is("merged_into_doctor_id", null)
      .neq("profile_status", "suppressed")
      .order("updated_at", { ascending: false }))

    const nationalDoctors = nationalRows.filter(d => {
      const target = normalize(specialty)
      const names = [d.primary_specialty, ...(d.specialties || [])].map(normalize).filter(Boolean)
      const directMatch = target && names.some(name => name === target || name.includes(target) || target.includes(name))
      const generalSurgeryMatch = isLaparoscopyRequirement && names.some(name =>
        name.includes("general surgery") || name.includes("general surgeon") || name.includes("laparoscopic surgery") || name.includes("laparoscopy")
      )
      return Boolean(directMatch || generalSurgeryMatch)
    })

    const nationalIds = nationalDoctors.map(d => d.id)
    const employmentByDoctor = {}
    const contactByDoctor = {}
    for (let offset = 0; offset < nationalIds.length; offset += 500) {
      const ids = nationalIds.slice(offset, offset + 500)
      if (!ids.length) continue
      const [employment, contacts] = await Promise.all([
        supabase.from("national_doctor_employments")
          .select("doctor_id,facility_name,designation,employment_status,city,state,last_verified_at,confidence_score,created_at")
          .in("doctor_id", ids).in("employment_status", ["current_verified", "current_reported"])
          .order("created_at", { ascending: false }),
        supabase.from("national_doctor_contacts")
          .select("doctor_id,contact_value,contact_type")
          .in("doctor_id", ids).eq("contact_type", "professional_phone")
          .eq("is_professional", true).eq("is_suppressed", false).eq("validation_status", "published")
      ])
      if (employment.error) throw employment.error
      if (contacts.error) throw contacts.error
      for (const row of employment.data || []) {
        if (!employmentByDoctor[row.doctor_id]) employmentByDoctor[row.doctor_id] = row
      }
      for (const row of contacts.data || []) {
        if (!contactByDoctor[row.doctor_id]) contactByDoctor[row.doctor_id] = []
        if (row.contact_value && !contactByDoctor[row.doctor_id].includes(row.contact_value)) contactByDoctor[row.doctor_id].push(row.contact_value)
      }
    }

    const candidates = [
      ...crmDoctors.map(d => ({
        source: "crm", id: d.id, name: d.name, specialty: d.specialty || specialty,
        qualification: d.qualification, experience_years: d.experience_years,
        current_workplace: d.current_location || [d.city, d.state].filter(Boolean).join(", "),
        current_city: d.city || d.current_location, current_state: d.state || req.state,
        relocation_preference: d.preferred_location || "",
        phones: d.phone ? [d.phone] : [], email: d.email || null,
        availability: d.availability_status || "Unknown"
      })),
      ...nationalDoctors.map(d => {
        const employment = employmentByDoctor[d.id]
        return {
          source: "national", id: d.id, name: d.full_name, specialty: d.primary_specialty || specialty,
          qualification: null, experience_years: d.experience_years,
          current_workplace: employment?.facility_name || null,
          current_city: employment?.city || d.city || d.district,
          current_state: employment?.state || d.state,
          relocation_preference: "",
          phones: contactByDoctor[d.id] || [], email: null,
          availability: "Not recorded"
        }
      })
    ]

    // Keep source records separate so recruiters can inspect the actual CRM and National database independently.
    const deduped = candidates.map(candidate => ({ ...candidate, sources: [candidate.source] }))

    const locationValues = new Map()
    for (const d of deduped) {
      const current = locationText(d.current_city, null, d.current_state)
      const preferred = d.relocation_preference && !isNationwide(d.relocation_preference)
        ? locationText(d.relocation_preference, null, req.state)
        : ""
      if (current) locationValues.set(normalize(current), current)
      if (preferred) locationValues.set(normalize(preferred), preferred)
    }

    const points = new Map()
    if (requirementPoint) points.set(normalize(requirementPlace), requirementPoint)
    // Keep geocoding bounded per request; un-geocoded locations are explicitly
    // reported as unknown rather than being assigned invented distances.
    let resolved = 0
    for (const [key, value] of locationValues) {
      if (points.has(key) || resolved >= 5) continue
      const point = await geocode(supabase, value)
      resolved += 1
      if (point) points.set(key, point)
      if (resolved < 5) await new Promise(resolve => setTimeout(resolve, 1050))
    }

    const grouped = { nearby: [], relocation: [], nationwide: [], locationUnknown: [] }
    for (const doctor of deduped) {
      const currentPlace = locationText(doctor.current_city, null, doctor.current_state)
      const currentPoint = points.get(normalize(currentPlace))
      const currentDistance = requirementPoint && currentPoint ? haversineKm(requirementPoint, currentPoint) : null
      const nationwide = isNationwide(doctor.relocation_preference)
      const preferredPlace = doctor.relocation_preference && !nationwide
        ? locationText(doctor.relocation_preference, null, req.state)
        : ""
      const preferredPoint = preferredPlace ? points.get(normalize(preferredPlace)) : null
      const relocationDistance = requirementPoint && preferredPoint ? haversineKm(requirementPoint, preferredPoint) : null

      const result = {
        ...doctor,
        current_distance_km: currentDistance === null ? null : Math.round(currentDistance * 10) / 10,
        relocation_distance_km: relocationDistance === null ? null : Math.round(relocationDistance * 10) / 10,
        location_note: currentDistance !== null
          ? "Calculated from mapped city coordinates (straight-line distance)"
          : currentPlace ? "Distance unavailable: city coordinates not resolved" : "Current location not recorded"
      }

      // Nationwide relocation is intentionally separate from the local radius.
      if (nationwide) {
        grouped.nationwide.push(result)
      } else if (currentDistance !== null && currentDistance <= radius) {
        grouped.nearby.push(result)
      } else if (relocationDistance !== null && relocationDistance <= radius) {
        grouped.relocation.push(result)
      } else if (currentDistance === null && relocationDistance === null) {
        // Only genuinely unlocatable candidates belong here. Known locations outside
        // the selected radius must not leak into this group.
        grouped.locationUnknown.push(result)
      }
    }

    for (const group of Object.values(grouped)) {
      group.sort((a, b) => {
        // In the National Doctors database, published professional phone availability takes priority.
        if (a.source === "national" && b.source === "national" && Boolean(a.phones?.length) !== Boolean(b.phones?.length)) {
          return Number(Boolean(b.phones?.length)) - Number(Boolean(a.phones?.length))
        }
        const da = a.current_distance_km ?? a.relocation_distance_km ?? Number.MAX_SAFE_INTEGER
        const db = b.current_distance_km ?? b.relocation_distance_km ?? Number.MAX_SAFE_INTEGER
        return da - db
      })
    }

    const { data: interests, error: interestError } = await supabase
      .from("requirement_doctor_interest")
      .select("source_database,crm_doctor_id,national_doctor_id,status,notes,last_contacted_at")
      .eq("requirement_id", id)
    if (interestError) throw interestError

    const interestMap = new Map((interests || []).map(row => [
      row.source_database + ":" + (row.crm_doctor_id || row.national_doctor_id),
      row
    ]))
    for (const group of Object.values(grouped)) {
      for (const doctor of group) {
        doctor.interest = doctor.sources.map(source => interestMap.get(source + ":" + doctor.id)).find(Boolean) || null
      }
    }

    return Response.json({
      success: true,
      requirement: { id: req.id, city: req.city || req.location, state: req.state, specialty, radius },
      distance_method: "Haversine straight-line distance using OpenStreetMap city coordinates; not road distance.",
      coordinate_status: requirementPoint ? "Requirement location mapped" : "Requirement location could not be mapped",
      groups: grouped,
      total: Object.values(grouped).reduce((sum, rows) => sum + rows.length, 0)
    })
  } catch (error) {
    console.error("Nearby doctor search failed:", error?.message || error)
    return Response.json({ success: false, error: "Unable to find nearby doctors. Please retry." }, { status: 500 })
  }
}

export async function PATCH(request, { params }) {
  const context = getNationalDoctorContext(request)
  if (context.response) return context.response
  const { supabase } = context
  const { id } = await params
  try {
    const body = await request.json()
    const source = safeText(body.source, 20)
    const doctorId = safeText(body.doctorId, 80)
    const status = safeText(body.status, 30)
    const notes = safeText(body.notes, 2000)
    const allowed = ["not_contacted", "contacted", "interested", "not_interested", "no_response", "follow_up"]
    if (!["crm", "national"].includes(source) || !doctorId || !allowed.includes(status)) {
      return Response.json({ success: false, error: "Invalid interest update." }, { status: 400 })
    }
    const payload = {
      requirement_id: Number(id),
      source_database: source,
      crm_doctor_id: source === "crm" ? Number(doctorId) : null,
      national_doctor_id: source === "national" ? doctorId : null,
      status,
      notes: notes || null,
      last_contacted_at: ["contacted", "interested", "not_interested", "no_response", "follow_up"].includes(status)
        ? new Date().toISOString() : null,
      updated_at: new Date().toISOString()
    }
    let existingQuery = supabase.from("requirement_doctor_interest")
      .select("id")
      .eq("requirement_id", Number(id))
    existingQuery = source === "crm"
      ? existingQuery.eq("crm_doctor_id", Number(doctorId))
      : existingQuery.eq("national_doctor_id", doctorId)
    const { data: existing, error: lookupError } = await existingQuery.maybeSingle()
    if (lookupError) throw lookupError

    const write = existing?.id
      ? await supabase.from("requirement_doctor_interest").update(payload).eq("id", existing.id)
          .select("status,notes,last_contacted_at").single()
      : await supabase.from("requirement_doctor_interest").insert(payload)
          .select("status,notes,last_contacted_at").single()
    if (write.error) throw write.error
    return Response.json({ success: true, interest: write.data })
  } catch (error) {
    console.error("Doctor interest update failed:", error?.message || error)
    return Response.json({ success: false, error: "Unable to save candidate interest." }, { status: 500 })
  }
}
