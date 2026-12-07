import { organizationSchema, websiteSchema } from "../../seo/schema"

const schemas = [organizationSchema(), websiteSchema()]

export const metadata = {
  title: {
    default: "Doctor Recruitment & Medical Jobs Across India",
    template: "%s | Medpact",
  },
  description:
    "Explore doctor vacancies across India by specialty and location. Register your professional profile with Medpact and discover medical career opportunities.",
  applicationName: "Medpact",
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Medpact",
    title: "Doctor Recruitment & Medical Jobs Across India | Medpact",
    description:
      "Explore doctor vacancies across India by specialty and location. Register your professional profile with Medpact.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Doctor Recruitment & Medical Jobs Across India | Medpact",
    description:
      "Explore doctor vacancies across India by specialty and location with Medpact.",
  },
}

export default function RecruitmentLayout({ children }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />
      {children}
    </>
  )
}
