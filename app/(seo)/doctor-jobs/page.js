import Link from "next/link"
import { buildPageMetadata } from "../../../seo/metadata"
import { DOCTOR_JOB_KEYWORDS } from "../../../seo/keywords"
import { organizationSchema, websiteSchema } from "../../../seo/schema"

export const metadata = buildPageMetadata({
  title: "Doctor Jobs in India | Current Doctor Vacancies | Medpact",
  description:
    "Explore doctor jobs and medical vacancies across India on Medpact. Discover opportunities by specialty and location, review vacancy details and register your interest.",
  path: "/doctor-jobs",
  keywords: DOCTOR_JOB_KEYWORDS,
})

const faqs = [
  {
    question: "What can doctors find on Medpact?",
    answer:
      "Doctors can explore available medical vacancies published on Medpact, including the specialty, location and other role details provided for each opening.",
  },
  {
    question: "Can I search for doctor jobs by location or specialty?",
    answer:
      "Yes. You can browse the current vacancy listings and use the available filters to explore opportunities by specialty and location.",
  },
  {
    question: "How do I express interest in a vacancy?",
    answer:
      "Review the vacancy information and use the Medpact registration process to register your interest in suitable opportunities.",
  },
  {
    question: "Are hospital names displayed in public vacancy listings?",
    answer:
      "No. Medpact's public vacancy listings do not display hospital identities.",
  },
]

export default function DoctorJobsPage() {
  const schemas = [organizationSchema(), websiteSchema()]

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
          Explore doctor job opportunities listed on Medpact. Browse available
          medical vacancies by specialty and location, review the details shared
          for each opening, and register your interest in roles that match your
          career plans.
        </p>
        <div style={styles.actions}>
          <Link href="/vacancies" style={styles.primary}>View Current Doctor Vacancies</Link>
          <Link href="/register" style={styles.secondary}>Register Your Doctor Profile</Link>
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Explore doctor vacancies across India</h2>
        <p style={styles.p}>
          Medical job opportunities can vary by clinical specialty, experience,
          position and work location. Medpact provides a place for doctors to
          discover the vacancy information currently available on the platform.
          Openings may change as recruitment requirements are updated.
        </p>
        <p style={styles.p}>
          Start with the current vacancy list to see the details available for
          each opportunity. Public listings do not disclose hospital identities.
        </p>
        <div style={styles.actionsLeft}>
          <Link href="/vacancies" style={styles.inlineLink}>Browse all available vacancies →</Link>
        </div>
      </section>

      <section style={styles.panel}>
        <h2 style={styles.h2}>How to use Medpact</h2>
        <ol style={styles.list}>
          <li>Browse the current doctor vacancies on Medpact.</li>
          <li>Review the specialty, location, experience and position details shown.</li>
          <li>Register your interest through the Medpact registration page.</li>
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
        <Link href="/hospital-recruitment">For hospitals</Link>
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
  actionsLeft: { marginTop: 20 },
  primary: { background: "#123b68", color: "#fff", padding: "14px 22px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  secondary: { background: "#fff", color: "#123b68", padding: "14px 22px", border: "1px solid #b8cce0", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  section: { maxWidth: 940, margin: "0 auto", padding: "54px 24px 28px" },
  h2: { color: "#123b68", fontSize: 27, margin: "0 0 16px" },
  p: { color: "#475569", fontSize: 16, lineHeight: 1.85 },
  panel: { maxWidth: 890, margin: "20px auto 30px", padding: 30, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14 },
  list: { color: "#475569", lineHeight: 2, paddingLeft: 22, marginBottom: 20 },
  inlineLink: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  faqList: { display: "grid", gap: 12 },
  faqItem: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: "18px 20px" },
  faqQuestion: { color: "#123b68", fontSize: 18, margin: "0 0 8px" },
  footer: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22, padding: 25, borderTop: "1px solid #e2e8f0" },
}
