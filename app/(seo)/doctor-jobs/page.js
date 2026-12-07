import Link from "next/link"
import { getPublicVacancies } from "../../../lib/seo/getPublicVacancies"
import { toSeoSlug } from "../../../lib/seo/slug"
import { buildPageMetadata } from "../../../seo/metadata"
import { DOCTOR_JOB_KEYWORDS } from "../../../seo/keywords"
import { organizationSchema, websiteSchema } from "../../../seo/schema"

export const dynamic = "force-dynamic"

export const metadata = buildPageMetadata({
  title: "Doctor Jobs in India – Current Doctor Vacancies | Medpact",
  description:
    "Looking for doctor jobs in India? Explore current doctor vacancies by specialty and city, review available role details and register your profile with Medpact.",
  path: "/doctor-jobs",
  keywords: DOCTOR_JOB_KEYWORDS,
})

const faqs = [
  {
    question: "How can I find doctor jobs on Medpact?",
    answer:
      "Browse the current vacancy information on this page or open the vacancies directory. Listings can include the specialty, location, number of positions and experience requirements when those details are available.",
  },
  {
    question: "Can I explore doctor vacancies by city and specialty?",
    answer:
      "Yes. Where current open requirements are available, Medpact provides location and specialty pages so doctors can explore relevant opportunities.",
  },
  {
    question: "How do I register my interest in a doctor vacancy?",
    answer:
      "Use the doctor registration page to submit your profile and register your interest in suitable opportunities.",
  },
  {
    question: "Are hospital names shown in public vacancy listings?",
    answer:
      "No. Hospital identities are not displayed in Medpact's public vacancy listings.",
  },
]

function uniqueVacancyLocations(vacancies) {
  const locations = new Map()

  for (const vacancy of vacancies) {
    const city = String(vacancy.city || "").trim()
    const slug = toSeoSlug(city)
    if (!city || !slug || locations.has(slug)) continue

    locations.set(slug, {
      slug,
      city,
      count: 1,
    })
  }

  return [...locations.values()].sort((a, b) => a.city.localeCompare(b.city))
}

function uniqueVacancyLocationGroups(vacancies) {
  const groups = new Map();

  for (const vacancy of vacancies) {
    const city = String(vacancy.city || "").trim();
    const state = String(vacancy.state || "").trim();
    const citySlug = toSeoSlug(city);
    if (!city || !citySlug) continue;

    const groupKey = state || "Other locations";
    if (!groups.has(groupKey)) groups.set(groupKey, new Map());
    if (!groups.get(groupKey).has(citySlug)) {
      groups.get(groupKey).set(citySlug, city);
    }
  }

  return [...groups.entries()]
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([state, cities]) => ({
      state,
      cities: [...cities.entries()]
        .sort((a, b) => a[1].localeCompare(b[1]))
        .map(([slug, city]) => ({ slug, city })),
    }));
}

function uniqueVacancySpecialtyLinks(vacancies) {
  const links = new Map()

  for (const vacancy of vacancies) {
    const city = String(vacancy.city || "").trim()
    const specialty = String(vacancy.specialty || vacancy.title || "").trim()
    const citySlug = toSeoSlug(city)
    const specialtySlug = toSeoSlug(specialty)
    if (!citySlug || !specialtySlug) continue

    const href = `/doctor-jobs/${citySlug}/${specialtySlug}`
    if (!links.has(href)) {
      links.set(href, { href, label: `${specialty} jobs in ${city}` })
    }
  }

  return [...links.values()].sort((a, b) => a.label.localeCompare(b.label))
}

export default async function DoctorJobsPage() {
  const result = await getPublicVacancies()
  const vacancies = result.error ? [] : result.vacancies || []
  const locations = uniqueVacancyLocations(vacancies)
  const locationGroups = uniqueVacancyLocationGroups(vacancies)
  const specialtyLinks = uniqueVacancySpecialtyLinks(vacancies)
  const schemas = [
    organizationSchema(),
    websiteSchema(),
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "https://www.medpact.in/" },
        { "@type": "ListItem", position: 2, name: "Doctor Jobs in India", item: "https://www.medpact.in/doctor-jobs" },
      ],
    },
  ]

  return (
    <main style={styles.page}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }}
      />

      <header style={styles.header}>
        <Link href="/" style={styles.brand}>Medpact</Link>
        <nav style={styles.nav} aria-label="Main navigation">
          <Link href="/vacancies" style={styles.navLink}>Browse Vacancies</Link>
          <Link href="/register" style={styles.navButton}>Register as a Doctor</Link>
        </nav>
      </header>

      <section style={styles.hero}>
        <p style={styles.eyebrow}>MEDICAL CAREERS · INDIA</p>
        <h1 style={styles.heading}>Doctor Jobs and Medical Vacancies in India</h1>
        <p style={styles.lead}>
          Explore current doctor job opportunities listed on Medpact. Browse
          available medical vacancies by specialty and location, review the
          role details available for each opening, and register your interest
          in opportunities that match your experience and career plans.
        </p>
        <div style={styles.actions}>
          <Link href="/vacancies" style={styles.primary}>View Current Doctor Vacancies</Link>
          <Link href="/register" style={styles.secondary}>Register Your Doctor Profile</Link>
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Current doctor vacancies in India</h2>
        {result.error ? (
          <p style={styles.p}>
            Current vacancy information is temporarily unavailable. Please
            visit the vacancies directory or try again later.
          </p>
        ) : vacancies.length === 0 ? (
          <p style={styles.p}>
            There are no current vacancy details to display here. Please check
            the vacancies directory again for updated opportunities.
          </p>
        ) : (
          <>
            <p style={styles.p}>
              The opportunities below are based on open requirements currently
              available on Medpact. Vacancy details can change as requirements
              are updated. Hospital identities are not displayed in public listings.
            </p>
            <p style={styles.count}>
              {vacancies.length} current {vacancies.length === 1 ? "vacancy" : "vacancies"} listed
            </p>
            <div style={styles.cards}>
              {vacancies.slice(0, 12).map((vacancy) => {
                const citySlug = toSeoSlug(vacancy.city)
                const specialtySlug = toSeoSlug(vacancy.specialty)
                const locationPath = citySlug && specialtySlug
                  ? `/doctor-jobs/${citySlug}/${specialtySlug}`
                  : citySlug
                    ? `/doctor-jobs/${citySlug}`
                    : "/vacancies"

                return (
                  <article key={vacancy.id} style={styles.card}>
                    <h3 style={styles.cardTitle}>
                      {vacancy.specialty || vacancy.title || "Medical Professional"}
                    </h3>
                    <p style={styles.location}>
                      {[vacancy.city, vacancy.state].filter(Boolean).join(", ") || "Location to be confirmed"}
                    </p>
                    <div style={styles.details}>
                      {vacancy.positions != null && <span>Positions: {vacancy.positions}</span>}
                      {vacancy.experienceRequired != null && (
                        <span>Experience: {String(vacancy.experienceRequired)}</span>
                      )}
                    </div>
                    <div style={styles.cardActions}>
                      <Link href={locationPath} style={styles.inlineLink}>View location details →</Link>
                      <Link href="/register" style={styles.applyLink}>Register interest</Link>
                    </div>
                  </article>
                )
              })}
            </div>
            <div style={styles.actionsLeft}>
              <Link href="/vacancies" style={styles.inlineLink}>Browse all current vacancies →</Link>
            </div>
          </>
        )}
      </section>

      {locationGroups.length > 0 && (
        <section style={styles.panel}>
          <h2 style={styles.h2}>Explore doctor jobs by state and city</h2>
          <p style={styles.p}>
            Browse locations with current open requirements. City links are
            generated from active vacancy information and may change as roles
            are filled or new requirements are added.
          </p>
          <div style={styles.locationGroups}>
            {locationGroups.map((group) => (
              <div key={group.state} style={styles.locationGroup}>
                <h3 style={styles.locationGroupTitle}>{group.state}</h3>
                <div style={styles.links}>
                  {group.cities.map((location) => (
                    <Link
                      key={location.slug}
                      href={"/doctor-jobs/" + location.slug}
                      style={styles.locationLink}
                    >
                      Doctor jobs in {location.city}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {specialtyLinks.length > 0 && (
        <section style={styles.panel}>
          <h2 style={styles.h2}>Explore current doctor jobs by specialty and city</h2>
          <p style={styles.p}>
            These links are generated from Medpact's currently open requirements.
            Choose a specialty and city to review matching vacancy information.
            Availability can change as employers update their requirements.
          </p>
          <div style={styles.links}>
            {specialtyLinks.map((item) => (
              <Link key={item.href} href={item.href} style={styles.locationLink}>
                {item.label}
              </Link>
            ))}
          </div>
        </section>
      )}

      <section style={styles.section}>
        <h2 style={styles.h2}>Doctor vacancies across medical specialties</h2>
        <p style={styles.p}>
          Medpact lists doctor and medical professional opportunities shared
          through its recruitment network. Current openings can vary by
          specialty, city, experience and number of positions. Review each
          listing for the details available at the time you enquire.
        </p>
        <p style={styles.p}>
          If you are looking for consultant, specialist or other doctor
          vacancies, browse the live listings and register your profile so
          Medpact can understand your qualifications, specialty and preferred
          work location.
        </p>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Explore doctor vacancies by specialty and location</h2>
        <p style={styles.p}>
          Medical job opportunities vary by clinical specialty, experience,
          position and work location. Review the details shown for each current
          opening and use the location pages to explore relevant vacancies.
          Availability can change as healthcare employers update their
          recruitment requirements.
        </p>
        <p style={styles.p}>
          Public vacancy listings may include specialty, city, state, number of
          positions and experience requirements when those details are provided.
          Hospital identities are kept private in public listings.
        </p>
      </section>

      <section style={styles.panel}>
        <h2 style={styles.h2}>How to apply for doctor vacancies</h2>
        <ol style={styles.list}>
          <li>Browse current doctor vacancies and select opportunities relevant to your specialty.</li>
          <li>Review the location, positions and experience details shown for each opening.</li>
          <li>Register your doctor profile and express interest in suitable opportunities.</li>
        </ol>
        <Link href="/register" style={styles.inlineLink}>Register as a doctor →</Link>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Frequently asked questions</h2>
        <div style={styles.faqList}>
          {faqs.map((item) => (
            <article key={item.question} style={styles.faqItem}>
              <h3 style={styles.faqQuestion}>{item.question}</h3>
              <p style={styles.p}>{item.answer}</p>
            </article>
          ))}
        </div>
      </section>

      <footer style={styles.footer}>
        <Link href="/vacancies">Current doctor vacancies</Link>
        <Link href="/register">Doctor registration</Link>
        <Link href="/">Medpact home</Link>
      </footer>
    </main>
  )
}

const styles = {
  page: { minHeight: "100vh", background: "#f8fafc", color: "#172033", fontFamily: "Arial, sans-serif" },
  header: { maxWidth: 1120, margin: "0 auto", padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap" },
  brand: { color: "#123b68", fontSize: 24, fontWeight: 800, textDecoration: "none" },
  nav: { display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" },
  navLink: { color: "#334155", textDecoration: "none", fontWeight: 600 },
  navButton: { background: "#123b68", color: "#fff", padding: "11px 18px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  hero: { background: "#eaf2fb", padding: "76px 24px 82px", textAlign: "center" },
  eyebrow: { color: "#27649b", fontSize: 12, fontWeight: 800, letterSpacing: 2 },
  heading: { maxWidth: 900, margin: "16px auto", fontSize: "clamp(34px, 5vw, 54px)", lineHeight: 1.12, color: "#123b68" },
  lead: { maxWidth: 820, margin: "0 auto", fontSize: 18, lineHeight: 1.8, color: "#475569" },
  actions: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12, marginTop: 30 },
  actionsLeft: { marginTop: 22 },
  primary: { background: "#123b68", color: "#fff", padding: "14px 22px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  secondary: { background: "#fff", color: "#123b68", padding: "14px 22px", border: "1px solid #b8cce0", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  section: { maxWidth: 1000, margin: "0 auto", padding: "54px 24px 28px" },
  h2: { color: "#123b68", fontSize: 27, margin: "0 0 16px" },
  p: { color: "#475569", fontSize: 16, lineHeight: 1.85 },
  count: { color: "#123b68", fontWeight: 700, margin: "18px 0" },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 16, marginTop: 22 },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 },
  cardTitle: { color: "#123b68", fontSize: 19, margin: "0 0 8px" },
  location: { color: "#475569", margin: "0 0 14px" },
  details: { display: "flex", gap: 12, flexWrap: "wrap", color: "#475569", fontSize: 14, marginBottom: 16 },
  cardActions: { display: "flex", justifyContent: "space-between", gap: 12, flexWrap: "wrap" },
  applyLink: { color: "#123b68", fontWeight: 700, textDecoration: "none" },
  inlineLink: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  panel: { maxWidth: 940, margin: "24px auto 30px", padding: 30, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14 },
  list: { color: "#475569", lineHeight: 2, paddingLeft: 22, marginBottom: 20 },
  links: { display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 },
  locationGroups: { display: "grid", gap: 22, marginTop: 20 },
  locationGroup: { paddingTop: 18, borderTop: "1px solid #e2e8f0" },
  locationGroupTitle: { color: "#123b68", fontSize: 18, margin: "0 0 12px" },
  locationLink: { color: "#1764a0", background: "#eff6ff", borderRadius: 20, padding: "8px 13px", textDecoration: "none", fontSize: 14, fontWeight: 600 },
  faqList: { display: "grid", gap: 12 },
  faqItem: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "18px 20px" },
  faqQuestion: { color: "#123b68", fontSize: 18, margin: "0 0 8px" },
  footer: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22, padding: 25, borderTop: "1px solid #e2e8f0" },
}
