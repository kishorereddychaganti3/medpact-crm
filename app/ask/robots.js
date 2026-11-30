export default function robots() {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/chat", "/api/"],
      },
    ],
    sitemap: "https://ask.medpact.in/sitemap.xml",
    host: "https://ask.medpact.in",
  }
}
