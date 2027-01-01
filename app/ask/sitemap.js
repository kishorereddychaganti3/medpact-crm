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
    .map((url) => ({
      url,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: url.endsWith("/") ? 0.8 : 0.6,
    }))
}

export default async function sitemap() {
  const ownEntries = [
    {
      url: "https://ask.medpact.in/",
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://ask.medpact.in/medical-specialties",
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ]

  const crossSiteEntries = await getCrossSiteEntries()
  return [...ownEntries, ...crossSiteEntries]
}
