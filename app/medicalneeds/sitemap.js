import { createClient } from "@supabase/supabase-js"

const SITE_URL = "https://care.medpact.in"

function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !key) return null
  return createClient(url, key, { auth: { persistSession: false } })
}

function entry(path, priority = 0.7, changeFrequency = "weekly") {
  return {
    url: `${SITE_URL}${path}`,
    changeFrequency,
    priority,
  }
}

export default async function sitemap() {
  const entries = [
    entry("/", 1, "weekly"),
    entry("/doctors", 0.8, "weekly"),
    entry("/hospitals", 0.8, "weekly"),
    entry("/treatments", 0.9, "weekly"),
  ]

  const supabase = getSupabase()
  if (!supabase) return entries

  const [treatments, doctors, hospitals] = await Promise.all([
    supabase.from("medical_treatments").select("slug,updated_at").eq("is_published", true),
    supabase.from("medical_doctors").select("slug,updated_at").eq("is_published", true),
    supabase.from("medical_hospitals").select("slug,updated_at").eq("is_published", true),
  ])

  for (const row of treatments.data || []) {
    if (!row.slug) continue
    entries.push({
      ...entry(`/treatments/${row.slug}`, 0.85, "monthly"),
      ...(row.updated_at ? { lastModified: new Date(row.updated_at) } : {}),
    })
  }

  for (const row of doctors.data || []) {
    if (!row.slug) continue
    entries.push({
      ...entry(`/doctors/${row.slug}`, 0.7, "monthly"),
      ...(row.updated_at ? { lastModified: new Date(row.updated_at) } : {}),
    })
  }

  for (const row of hospitals.data || []) {
    if (!row.slug) continue
    entries.push({
      ...entry(`/hospitals/${row.slug}`, 0.75, "monthly"),
      ...(row.updated_at ? { lastModified: new Date(row.updated_at) } : {}),
    })
  }

  return entries
}
