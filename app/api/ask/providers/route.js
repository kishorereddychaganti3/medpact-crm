import { z } from "zod"
import { getAskAdminSupabase, geocodeAskLocation, haversineAskKm, normalizeAskLocation } from "../../../../lib/ask-server"

export const runtime = "nodejs"
export const dynamic = "force-dynamic"

const schema = z.object({
  message: z.string().trim().min(1).max(2000),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional()
}).strict()

function inferSpecialty(text, specialties) {
  const synonyms = [
    ["orthoped", ["orthopaedics", "orthopedic", "orthopaedic", "orthopaedic surgery"]],
    ["cardio", ["cardiology", "cardiologist", "cardiac"]],
    ["gyne", ["gynecology", "gynaecology", "obstetrics and gynecology", "obstetrician"]],
    ["neuro", ["headache", "headaches", "migraine", "neurology", "neurologist", "dizziness"]],
    ["pediatric", ["paediatrics", "pediatrics", "pediatrician"]],
    ["dermat", ["dermatology", "dermatologist"]],
    ["ophthalm", ["ophthalmology", "ophthalmologist", "eye specialist"]],
    ["urolog", ["urology", "urologist"]],
    ["psychiatr", ["psychiatry", "psychiatrist"]],
    ["oncolog", ["oncology", "oncologist"]],
    ["ent", ["otorhinolaryngology", "ent specialist"]],
    ["general surgery", ["general surgery", "surgeon"]],
    ["internal medicine", ["internal medicine", "physician"]]
  ]
  const normalized = normalizeAskLocation(text)
  const matched = synonyms.find(([, terms]) => terms.some(term => normalized.includes(normalizeAskLocation(term))))
  if (matched) {
    const term = matched[1].map(normalizeAskLocation)
    return (specialties || []).find(row => term.some(value => normalizeAskLocation(row.name).includes(value) || value.includes(normalizeAskLocation(row.name))))?.name || matched[1][0]
  }
  return [...(specialties || [])].map(row => row.name).filter(name => matchesPhrase(text, name)).sort((a,b) => b.length-a.length)[0] || ""
}

function matchesPhrase(text, value) {
  const a = normalizeAskLocation(text)
  const b = normalizeAskLocation(value)
  return !!b && (a.includes(b) || b.split(" ").every(word => a.includes(word)))
}

export async function POST(request) {
  const origin = request.headers.get("origin")
  if (origin) {
    try { if (new URL(origin).origin !== new URL(request.url).origin) return Response.json({ error: "Request origin could not be verified." }, { status: 403 }) }
    catch { return Response.json({ error: "Request origin could not be verified." }, { status: 403 }) }
  }
  let body
  try { body = schema.parse(await request.json()) }
  catch { return Response.json({ success: false, error: "Please provide a valid provider search request." }, { status: 400 }) }

  const text = body.message
  const asksProvider = /\b(doctor|doctors|hospital|hospitals|clinic|specialist|specialists|cardiologist|orthopedic|orthopaedic|gynecologist|gynaecologist|neurologist|surgeon|physician|nearby|near me|where can i go|who can i consult)\b/i.test(text)
  if (!asksProvider) return Response.json({ success: true, searched: false, doctors: [], hospitals: [] })

  try {
    const db = getAskAdminSupabase()
    const [{ data: cities, error: cityError }, { data: specialties, error: specialtyError }] = await Promise.all([
      db.from("cities").select("id,name").order("name"),
      db.from("specialties").select("name").order("name")
    ])
    if (cityError) throw cityError
    if (specialtyError) throw specialtyError

    const city = [...(cities || [])].map(row => row.name).filter(name => matchesPhrase(text, name)).sort((a,b) => b.length-a.length)[0] || ""
    const specialty = inferSpecialty(text, specialties)
    const isHospitalAsk = /\b(hospital|hospitals|cardiac hospital|maternity hospital|emergency hospital)\b/i.test(text)
    const isDoctorAsk = /\b(doctor|doctors|specialist|specialists|cardiologist|orthopedic|orthopaedic|gynecologist|gynaecologist|neurologist|surgeon|physician)\b/i.test(text)
    if (!city && !(Number.isFinite(body.latitude) && Number.isFinite(body.longitude))) {
      return Response.json({ success: true, searched: true, needsLocation: true, specialty, doctors: [], hospitals: [] })
    }

    const originPoint = Number.isFinite(body.latitude) && Number.isFinite(body.longitude)
      ? { latitude: body.latitude, longitude: body.longitude }
      : await geocodeAskLocation(db, `${city}, India`)
    if (!originPoint) return Response.json({ success: true, searched: true, locationUnresolved: true, city, specialty, doctors: [], hospitals: [] })

    const matchedCity = (cities || []).find(row => normalizeAskLocation(row.name) === normalizeAskLocation(city))
    const doctorQuery = db.from("doctors")
      .select("id,name,specialty,specialty_id,city,city_id,state,state_id,current_location,experience_years,availability_status,ask_public_directory_latitude,ask_public_directory_longitude,medpact_score,specialties(name)")
      .eq("ask_public_directory_enabled", true)
      .limit(500)
    const hospitalQuery = db.from("hospitals")
      .select("id,hospital_name,city,state,city_id,state_id,hospital_type,status,ask_public_directory_latitude,ask_public_directory_longitude,medpact_score")
      .eq("ask_public_directory_enabled", true)
      .eq("status", "active")
      .limit(500)
    if (matchedCity?.id) {
      doctorQuery.eq("city_id", matchedCity.id)
      hospitalQuery.eq("city_id", matchedCity.id)
    }
    const [doctorResult, hospitalResult] = await Promise.all([doctorQuery, hospitalQuery])
    if (doctorResult.error) throw doctorResult.error
    if (hospitalResult.error) throw hospitalResult.error

    // Resolve normalized city/state IDs before calculating distance.
    const [{ data: cityRows, error: citiesError }, { data: stateRows, error: statesError }] = await Promise.all([
      db.from("cities").select("id,name,state_id"),
      db.from("states").select("id,name")
    ])
    if (citiesError) throw citiesError
    if (statesError) throw statesError
    const cityById = new Map((cityRows || []).map(row => [Number(row.id), row]))
    const stateById = new Map((stateRows || []).map(row => [Number(row.id), row]))
    const doctorsWithLocation = (doctorResult.data || []).map(row => {
      const cityRow = cityById.get(Number(row.city_id))
      const stateRow = stateById.get(Number(row.state_id)) || stateById.get(Number(cityRow?.state_id))
      return { ...row, city: row.city || cityRow?.name || row.current_location || "", state: row.state || stateRow?.name || "" }
    })
    const hospitalsWithLocation = (hospitalResult.data || []).map(row => {
      const cityRow = cityById.get(Number(row.city_id))
      const stateRow = stateById.get(Number(row.state_id)) || stateById.get(Number(cityRow?.state_id))
      return { ...row, city: row.city || cityRow?.name || "", state: row.state || stateRow?.name || "" }
    })

    // A request for either category returns both doctors and hospitals.
    const wantsProviders = isDoctorAsk || isHospitalAsk
    const doctorCandidates = wantsProviders ? doctorsWithLocation : []
    const hospitalCandidates = wantsProviders ? hospitalsWithLocation : []
    const all = [
      ...doctorCandidates.map(row => ({ kind: "doctor", row, city: row.city || row.current_location })),
      ...hospitalCandidates.map(row => ({ kind: "hospital", row, city: row.city }))
    ]
    const results = { doctors: [], hospitals: [] }
    const pointCache = new Map()
    const cityPointTasks = new Map()
    for (const item of all) {
      const key = normalizeAskLocation(`${item.city || ""}, ${item.row.state || ""}, India`)
      if (item.city && !cityPointTasks.has(key)) cityPointTasks.set(key, geocodeAskLocation(db, `${item.city}, ${item.row.state || ""}, India`))
    }
    const cityPointEntries = await Promise.all([...cityPointTasks.entries()].map(async ([key, task]) => [key, await task]))
    for (const [key, point] of cityPointEntries) pointCache.set(key, point)
    for (const item of all) {
      const row = item.row
      let point = null
      const lat = Number(row.ask_public_directory_latitude)
      const lon = Number(row.ask_public_directory_longitude)
      if (Number.isFinite(lat) && Number.isFinite(lon) && row.ask_public_directory_latitude !== null && row.ask_public_directory_longitude !== null) {
        point = { latitude: lat, longitude: lon }
      } else {
        const key = normalizeAskLocation(`${item.city || ""}, ${row.state || ""}, India`)
        if (pointCache.has(key)) point = pointCache.get(key)
      }
      if (!point) continue
      const distance = haversineAskKm(originPoint, point)
      if (distance > 100) continue
      const common = { id: row.id, city: item.city || "", state: row.state || "", distanceKm: Math.round(distance * 10) / 10 }
      if (item.kind === "doctor") {
        results.doctors.push({ ...common, name: row.name, specialty: row.specialty || row.specialties?.name || specialty || "Medical specialist", experienceYears: row.experience_years, medpactScore: Number(row.medpact_score) || 94 })
      } else {
        results.hospitals.push({ ...common, name: row.hospital_name, hospitalType: row.hospital_type || "Hospital", medpactScore: Number(row.medpact_score) || 94 })
      }
    }
    const exactSpecialty = value => specialty && matchesPhrase(value || "", specialty) ? 0 : 1
    const fallbackRelevance = value => /general medicine|internal medicine|family medicine|physician|mbbs doctor/i.test(value || "") ? 0 : 1
    results.doctors.sort((a,b) => exactSpecialty(a.specialty)-exactSpecialty(b.specialty) || fallbackRelevance(a.specialty)-fallbackRelevance(b.specialty) || b.medpactScore-a.medpactScore || a.distanceKm-b.distanceKm)
    results.hospitals.sort((a,b) => b.medpactScore-a.medpactScore || a.distanceKm-b.distanceKm)
    return Response.json({
      success: true, searched: true, city, specialty, radiusKm: 100,
      distanceMethod: "Straight-line distance calculated from mapped coordinates.",
      doctors: results.doctors.slice(0, 3),
      hospitals: results.hospitals.slice(0, 3),
      noResults: results.doctors.length === 0 && results.hospitals.length === 0
    })
  } catch (error) {
    console.error("Ask provider search failed:", error?.message || error)
    return Response.json({ success: false, error: "We couldn't complete the nearby provider search. Please try again." }, { status: 500 })
  }
}
