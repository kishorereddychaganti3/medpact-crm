import { getPublicVacancies } from "../lib/seo/getPublicVacancies"
import { toSeoSlug } from "../lib/seo/slug"

const BASE_URL = "https://www.medpact.in"

export default async function sitemap() {
  const now = new Date()
  const staticPaths = [
    "/",
    "/vacancies",
    "/register",
    "/doctor-jobs",
    "/hospital-recruitment",
    "/contact",
  ]

  const staticEntries = staticPaths.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: path === "/" ? "weekly" : "daily",
    priority: path === "/" ? 1 : path === "/doctor-jobs" || path === "/vacancies" ? 0.9 : 0.7,
  }))

  // Include only doctor-location pages backed by currently open vacancies.
  // Generic hospital city/state pages are intentionally excluded because
  // Medpact's hospital-facing purpose is explained on the main page instead.
  let doctorPaths = []

  try {
    const result = await getPublicVacancies()
    const vacancies = result.error ? [] : result.vacancies || []
    const paths = new Set()

    for (const vacancy of vacancies) {
      const city = toSeoSlug(vacancy.city)
      const state = toSeoSlug(vacancy.state)
      const specialty = toSeoSlug(vacancy.specialty)

      if (city) paths.add(`/doctor-jobs/${city}`)
      if (state) paths.add(`/doctor-jobs/${state}`)
      if (city && specialty) paths.add(`/doctor-jobs/${city}/${specialty}`)
    }

    doctorPaths = [...paths]
  } catch (error) {
    console.error("Unable to build doctor SEO sitemap entries:", error.message)
  }

  const doctorEntries = doctorPaths.map((path) => ({
    url: `${BASE_URL}${path}`,
    lastModified: now,
    changeFrequency: "daily",
    priority: 0.8,
  }))

  return [...staticEntries, ...doctorEntries]
}
