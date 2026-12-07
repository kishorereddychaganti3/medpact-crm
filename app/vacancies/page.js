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
    <>
      <VacanciesClient
        initialVacancies={result.vacancies}
        initialError={result.error}
      />
      <section
        aria-labelledby="doctor-vacancies-guide"
        style={{
          maxWidth: 1080,
          margin: "0 auto",
          padding: "0 24px 56px",
          color: "#334155",
          lineHeight: 1.8,
        }}
      >
        <h2 id="doctor-vacancies-guide" style={{ color: "#102b46", fontSize: 24 }}>
          Doctor vacancies across India
        </h2>
        <p>
          Use the vacancy search and filters to explore current medical job
          opportunities by specialty, city and state. Each listing displays the
          available role information, such as location, number of positions and
          experience requirements when those details have been provided.
        </p>
        <p>
          Vacancy information changes as healthcare employers update their
          requirements. Review the details shown for an opening and register
          your doctor profile with Medpact to express interest in a suitable
          opportunity. Hospital identities are not displayed in public listings.
        </p>
        <p>
          You can also browse the
          {" "}
          <a href="/doctor-jobs" style={{ color: "#087e8b", fontWeight: 700 }}>
            doctor jobs directory
          </a>
          {" "}for location-based vacancy pages, or visit
          {" "}
          <a href="/register" style={{ color: "#087e8b", fontWeight: 700 }}>
            doctor registration
          </a>
          {" "}to submit your professional profile.
        </p>
      </section>
    </>
  )
}
