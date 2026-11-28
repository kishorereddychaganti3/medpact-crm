import { absoluteUrl, DEFAULT_DESCRIPTION, SITE_NAME } from "./config"

export function buildPageMetadata({ title, description = DEFAULT_DESCRIPTION, path = "/", keywords = [] }) {
  const canonical = absoluteUrl(path)
  return {
    title,
    description,
    keywords,
    alternates: { canonical },
    openGraph: {
      type: "website",
      locale: "en_IN",
      url: canonical,
      siteName: SITE_NAME,
      title,
      description,
    },
    twitter: { card: "summary", title, description },
  }
}
