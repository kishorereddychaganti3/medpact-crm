import Link from "next/link"
import { buildPageMetadata } from "../../../seo/metadata"
import { DOCTOR_JOB_KEYWORDS } from "../../../seo/keywords"
import { organizationSchema, websiteSchema } from "../../../seo/schema"

export const metadata = buildPageMetadata({
  title: "Doctor Jobs in India | Medical Vacancies | Medpact",
  description: "Explore doctor job opportunities and medical vacancies across India. Browse current openings on Medpact and register your interest in suitable opportunities and requirements.",
  path: "/doctor-jobs",
  keywords: DOCTOR_JOB_KEYWORDS,
})

export default function DoctorJobsPage() {
  const schemas = [organizationSchema(), websiteSchema()]
  return (
    <main style={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }} />
      <header style={styles.header}>
        <Link href="/" style={styles.brand}>Medpact</Link>
        <nav style={styles.nav}>
          <Link href="/vacancies" style={styles.navLink}>Browse Vacancies</Link>
          <Link href="/register" style={styles.navButton}>Register</Link>
        </nav>
      </header>
      <section style={styles.hero}>
        <p style={styles.eyebrow}>MEDICAL CAREERS · INDIA</p>
        <h1 style={styles.heading}>Doctor Jobs and Medical Vacancies in India</h1>
        <p style={styles.lead}>Find doctor career opportunities across India. Medpact helps connect doctors with healthcare employers and provides a simple way to express interest in suitable openings.</p>
        <div style={styles.actions}>
          <Link href="/vacancies" style={styles.primary}>View Current Vacancies</Link>
          <Link href="/register" style={styles.secondary}>Register as a Doctor</Link>
        </div>
      </section>
      <section style={styles.section}>
        <h2 style={styles.h2}>Explore medical career opportunities</h2>
        <p style={styles.p}>Medical opportunities can differ by specialty, experience, location, and employer requirements. Review current vacancy listings for the information available on each opening.</p>
        <p style={styles.p}>Medpact's public vacancy listings share relevant job details without publishing confidential hospital identities.</p>
      </section>
      <section style={styles.panel}>
        <h2 style={styles.h2}>How to get started</h2>
        <ol style={styles.list}>
          <li>Browse the current vacancies listed on Medpact.</li>
          <li>Review specialty, location, experience and position details.</li>
          <li>Register your interest through the Medpact registration page.</li>
        </ol>
        <Link href="/vacancies" style={styles.link}>Explore doctor vacancies →</Link>
      </section>
      <footer style={styles.footer}><span>© {new Date().getFullYear()} Medpact</span><Link href="/" style={styles.link}>Home</Link></footer>
    </main>
  )
}

const styles = {
  page: { minHeight: "100vh", background: "#f8fafc", color: "#172033", fontFamily: "Arial, sans-serif" },
  header: { maxWidth: 1120, margin: "0 auto", padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 },
  brand: { color: "#123b68", fontSize: 24, fontWeight: 800, textDecoration: "none" },
  nav: { display: "flex", alignItems: "center", gap: 18 },
  navLink: { color: "#334155", textDecoration: "none", fontWeight: 600 },
  navButton: { background: "#123b68", color: "#fff", padding: "11px 18px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  hero: { background: "#eaf2fb", padding: "76px 24px 82px", textAlign: "center" },
  eyebrow: { color: "#27649b", fontSize: 12, fontWeight: 800, letterSpacing: 2 },
  heading: { maxWidth: 850, margin: "16px auto", fontSize: "clamp(34px, 5vw, 54px)", lineHeight: 1.12, color: "#123b68" },
  lead: { maxWidth: 760, margin: "0 auto", fontSize: 18, lineHeight: 1.75, color: "#475569" },
  actions: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 12, marginTop: 30 },
  primary: { background: "#123b68", color: "#fff", padding: "14px 22px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  secondary: { background: "#fff", color: "#123b68", padding: "14px 22px", border: "1px solid #b8cce0", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  section: { maxWidth: 900, margin: "0 auto", padding: "58px 24px 28px" },
  h2: { color: "#123b68", fontSize: 27, margin: "0 0 16px" },
  p: { color: "#475569", fontSize: 16, lineHeight: 1.8 },
  panel: { maxWidth: 850, margin: "12px auto 60px", padding: 30, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14 },
  list: { color: "#475569", lineHeight: 2, paddingLeft: 22, marginBottom: 20 },
  link: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  footer: { maxWidth: 1120, margin: "0 auto", padding: 24, borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", color: "#64748b" },
}
