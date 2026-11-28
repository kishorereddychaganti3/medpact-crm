import VacanciesClient from "./VacanciesClient"
import { getPublicVacancies } from "../../lib/seo/getPublicVacancies"

export const dynamic = "force-dynamic"

export const metadata = {
  title: "Doctor Vacancies in India | Medical Jobs | Medpact",
  description:
    "Browse current doctor vacancies across India by specialty, city and state. Explore medical job opportunities and register your interest with Medpact.",
  alternates: {
    canonical: "/vacancies",
  },
  openGraph: {
    title: "Doctor Vacancies in India | Medical Jobs | Medpact",
    description:
      "Browse current doctor vacancies across India by specialty, city and state. Explore medical job opportunities with Medpact.",
    url: "https://www.medpact.in/vacancies",
    siteName: "Medpact",
    type: "website",
  },
}

export default async function VacanciesPage() {
  const result = await getPublicVacancies()

  return (
    <VacanciesClient
      initialVacancies={result.vacancies}
      initialError={result.error}
    />
  )
}
