import { createClient } from "@supabase/supabase-js"
import { medicalTreatmentGuides } from "../../../data/medical-treatment-guides"

export const dynamic = "force-dynamic"
export const revalidate = 0

const SITE_URL = "https://care.medpact.in"

function xmlEscape(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&apos;",
  })[character])
}

function createSitemap(paths) {
  const uniquePaths = [...new Set(paths.filter(Boolean))]
  const body = '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    uniquePaths.map((path) => '  <url><loc>' + xmlEscape(SITE_URL + path) +
      '</loc></url>').join("\n") +
    '\n</urlset>'

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=300, s-maxage=300",
    },
  })
}

export async function GET() {
  const paths = [
    "/",
    "/doctors",
    "/hospitals",
    "/treatments",
    "/international-patient-journey",
    "/treatment-guides",
    ...medicalTreatmentGuides.map((guide) => "/treatment-guides/" + guide.slug),
  ]

  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    if (url && key) {
      const supabase = createClient(url, key, { auth: { persistSession: false } })
      const [treatments, doctors, hospitals] = await Promise.all([
        supabase.from("medical_treatments").select("slug").eq("is_published", true),
        supabase.from("medical_doctors").select("slug").eq("is_published", true),
        supabase.from("medical_hospitals").select("slug").eq("is_published", true),
      ])

      for (const result of [treatments, doctors, hospitals]) {
        if (result.error) console.error("Care sitemap data query:", result.error)
      }
      for (const row of treatments.data || []) if (row.slug) paths.push("/treatments/" + row.slug)
      for (const row of doctors.data || []) if (row.slug) paths.push("/doctors/" + row.slug)
      for (const row of hospitals.data || []) if (row.slug) paths.push("/hospitals/" + row.slug)
    }
  } catch (error) {
    // Static treatment-guide URLs remain available if Supabase is temporarily unavailable.
    console.error("Care sitemap database fallback:", error)
  }

  return createSitemap(paths)
}
