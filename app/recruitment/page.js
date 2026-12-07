import RecruitmentHomeClient from "./HomeClient"
import { getPublicVacancies } from "../../lib/seo/getPublicVacancies"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Doctor Jobs in India | Medical Vacancies | Medpact",
  description:
    "Explore current doctor jobs and medical vacancies across India. Find opportunities by specialty and location, and register your doctor profile with Medpact.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Doctor Jobs in India | Medical Vacancies | Medpact",
    description:
      "Explore current doctor jobs and medical vacancies across India. Find opportunities by specialty and location with Medpact.",
    url: "https://www.medpact.in/",
    siteName: "Medpact",
    type: "website",
  },
}

export default async function RecruitmentHomePage() {
  const result = await getPublicVacancies()

  return (
    <RecruitmentHomeClient
      initialVacancies={(result.vacancies || []).slice(0, 9)}
      initialError={result.error || ""}
    />
  )
}
