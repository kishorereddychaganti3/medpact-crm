import { getPublicVacancies } from "../lib/seo/getPublicVacancies"
import { toSeoSlug } from "../lib/seo/slug"

const BASE_URL = "https://www.medpact.in"

export default async function sitemap() {
  const staticPaths = [
    "/",
    "/vacancies",
    "/register",
    "/doctor-jobs",
    "/hospital-recruitment",
    "/contact",
    "/privacy-policy",
  ]

  // Do not claim that every static page changed every time the sitemap is
  // requested. Google can use the URL and its own crawl signals instead.
  const staticEntries = staticPaths.map((path) => ({
    url: `${BASE_URL}${path}`,
    changeFrequency: path === "/" ? "weekly" : "daily",
    priority: path === "/" ? 1 : path === "/doctor-jobs" || path === "/vacancies" ? 0.9 : 0.7,
  }))

  // Include only doctor-location pages backed by currently open vacancies.
  // Keep the most recent underlying vacancy date for each URL so lastModified
  // reflects actual source changes rather than the time this sitemap was built.
  const latestDatesByPath = new Map()

  try {
    const result = await getPublicVacancies()
    const vacancies = result.error ? [] : result.vacancies || []

    function addPath(path, vacancyDate) {
      if (!path) return

      const timestamp = vacancyDate ? new Date(vacancyDate).getTime() : NaN
      const previous = latestDatesByPath.get(path)

      if (!previous || (Number.isFinite(timestamp) && timestamp > previous.timestamp)) {
        latestDatesByPath.set(path, {
          timestamp: Number.isFinite(timestamp) ? timestamp : 0,
        })
      }
    }

    for (const vacancy of vacancies) {
      const city = toSeoSlug(vacancy.city)
      const state = toSeoSlug(vacancy.state)
      const specialty = toSeoSlug(vacancy.specialty)

      if (city) addPath(`/doctor-jobs/${city}`, vacancy.date)
      if (state) addPath(`/doctor-jobs/${state}`, vacancy.date)
      if (city && specialty) {
        addPath(`/doctor-jobs/${city}/${specialty}`, vacancy.date)
      }
    }
  } catch (error) {
    console.error("Unable to build doctor SEO sitemap entries:", error.message)
  }

  const doctorEntries = [...latestDatesByPath.entries()].map(([path, value]) => ({
    url: `${BASE_URL}${path}`,
    ...(value.timestamp ? { lastModified: new Date(value.timestamp) } : {}),
    changeFrequency: "daily",
    priority: 0.8,
  }))

  return [...staticEntries, ...doctorEntries]
}
