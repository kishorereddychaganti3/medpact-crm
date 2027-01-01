export default function sitemap() {
  const lastModified = new Date()
  return [
    {
      url: "https://ask.medpact.in/",
      lastModified,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: "https://ask.medpact.in/medical-specialties",
      lastModified,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ]
}
