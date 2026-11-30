export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: "https://ask.medpact.in/sitemap.xml",
    host: "https://ask.medpact.in",
  }
}
