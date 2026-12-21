import { absoluteUrl, SITE_NAME } from "./config"

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    description: "Medpact connects doctors with healthcare career opportunities and supports hospitals with doctor recruitment across India.",
    sameAs: [
      "https://www.instagram.com/medpact2026/",
      "https://www.facebook.com/profile.php?id=100063756290281",
      "https://www.youtube.com/channel/UChHMO4idzjP55UUWJ7f0lwQ",
    ],
  }
}

export function websiteSchema() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: SITE_NAME,
    url: absoluteUrl("/"),
    inLanguage: "en-IN",
  }
}
