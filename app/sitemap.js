import { getPublicVacancies } from "../lib/seo/getPublicVacancies"
import { toSeoSlug } from "../lib/seo/slug"

const BASE_URL = "https://www.medpact.in"
const CROSS_SITE_SITEMAPS = [
  "https://care.medpact.in/sitemap.xml",
  "https://blog.medpact.in/sitemap.xml",
]

async function getCrossSiteEntries() {
  const results = await Promise.allSettled(
    CROSS_SITE_SITEMAPS.map(async (sitemapUrl) => {
      const response = await fetch(sitemapUrl, { cache: "no-store" })
      if (!response.ok) throw new Error(`Sitemap returned ${response.status}: ${sitemapUrl}`)
      const xml = await response.text()
      return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)]
        .map((match) => match[1].trim())
        .filter((url) => /^https:\/\/(care|blog)\.medpact\.in\//i.test(url))
    })
  )

  return [...new Set(results.flatMap((result) => result.status === "fulfilled" ? result.value : []))]
    .map((url) => ({ url, changeFrequency: "weekly", priority: url.endsWith("/") ? 0.8 : 0.6 }))
}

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

  const staticEntries = staticPaths.map((path) => ({
    url: `${BASE_URL}${path}`,
    changeFrequency: path === "/" ? "weekly" : "daily",
    priority: path === "/" ? 1 : path === "/doctor-jobs" || path === "/vacancies" ? 0.9 : 0.7,
  }))

  const latestDatesByPath = new Map()

  try {
    const result = await getPublicVacancies()
    const vacancies = result.error ? [] : result.vacancies || []

    function addPath(path, vacancyDate) {
      if (!path) return
      const timestamp = vacancyDate ? new Date(vacancyDate).getTime() : NaN
      const previous = latestDatesByPath.get(path)
      if (!previous || (Number.isFinite(timestamp) && timestamp > previous.timestamp)) {
        latestDatesByPath.set(path, { timestamp: Number.isFinite(timestamp) ? timestamp : 0 })
      }
    }

    for (const vacancy of vacancies) {
      const city = toSeoSlug(vacancy.city)
      const state = toSeoSlug(vacancy.state)
      const specialty = toSeoSlug(vacancy.specialty)
      if (city) addPath(`/doctor-jobs/${city}`, vacancy.date)
      if (state) addPath(`/doctor-jobs/${state}`, vacancy.date)
      if (city && specialty) addPath(`/doctor-jobs/${city}/${specialty}`, vacancy.date)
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

  const crossSiteEntries = await getCrossSiteEntries()
  return [...staticEntries, ...doctorEntries, ...crossSiteEntries]
}
