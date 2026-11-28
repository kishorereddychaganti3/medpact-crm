export const SITE_URL = "https://www.medpact.in"
export const SITE_NAME = "Medpact"

export const DEFAULT_DESCRIPTION =
  "Medpact connects doctors with healthcare career opportunities and helps hospitals with doctor recruitment across India."

export const DEFAULT_KEYWORDS = [
  "doctor jobs in India",
  "doctor vacancies in India",
  "medical jobs in India",
  "hospital doctor recruitment",
  "healthcare recruitment India",
]

export function absoluteUrl(path = "/") {
  const normalized = path.startsWith("/") ? path : `/${path}`
  return new URL(normalized, SITE_URL).toString()
}
