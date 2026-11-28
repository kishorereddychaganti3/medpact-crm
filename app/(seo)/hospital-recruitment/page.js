import Link from "next/link"
import { buildPageMetadata } from "../../../seo/metadata"
import { HOSPITAL_RECRUITMENT_KEYWORDS } from "../../../seo/keywords"
import { organizationSchema, websiteSchema } from "../../../seo/schema"

export const metadata = buildPageMetadata({
  title: "Doctor Recruitment Services for Hospitals in India | Medpact",
  description: "Medpact supports hospitals seeking doctors and medical specialists in India. Connect with our healthcare recruitment team to discuss your staffing requirements.",
  path: "/hospital-recruitment",
  keywords: HOSPITAL_RECRUITMENT_KEYWORDS,
})

export default function HospitalRecruitmentPage() {
  const schemas = [organizationSchema(), websiteSchema()]
  return (
    <main style={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }} />
      <header style={styles.header}>
        <Link href="/" style={styles.brand}>Medpact</Link>
        <nav style={styles.nav}>
          <Link href="/vacancies" style={styles.navLink}>Doctor Opportunities</Link>
          <Link href="/contact" style={styles.navButton}>Contact Medpact</Link>
        </nav>
      </header>
      <section style={styles.hero}>
        <p style={styles.eyebrow}>HEALTHCARE RECRUITMENT · INDIA</p>
        <h1 style={styles.heading}>Doctor Recruitment Support for Hospitals</h1>
        <p style={styles.lead}>Finding the right medical professionals is important to the quality and continuity of healthcare services. Medpact works with healthcare employers to understand doctor requirements and support recruitment enquiries.</p>
        <div style={styles.actions}><Link href="/contact" style={styles.primary}>Discuss a Recruitment Requirement</Link></div>
      </section>
      <section style={styles.section}>
        <h2 style={styles.h2}>Recruitment for medical roles</h2>
        <p style={styles.p}>Hospitals and healthcare organisations may need doctors across different specialties, levels of experience and locations. A clear requirement helps establish the role, qualifications, experience, location and expected joining timeline.</p>
        <p style={styles.p}>Medpact invites hospitals to share their recruitment requirements so the team can understand the need and discuss the next steps.</p>
      </section>
      <section style={styles.panel}>
        <h2 style={styles.h2}>Share your requirement</h2>
        <ol style={styles.list}>
          <li>Tell us the specialty and number of doctor positions required.</li>
          <li>Share the location, experience expectations and other role details.</li>
          <li>Discuss the recruitment process and suitable next steps with Medpact.</li>
        </ol>
        <Link href="/contact" style={styles.link}>Contact the Medpact team →</Link>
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
  section: { maxWidth: 900, margin: "0 auto", padding: "58px 24px 28px" },
  h2: { color: "#123b68", fontSize: 27, margin: "0 0 16px" },
  p: { color: "#475569", fontSize: 16, lineHeight: 1.8 },
  panel: { maxWidth: 850, margin: "12px auto 60px", padding: 30, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14 },
  list: { color: "#475569", lineHeight: 2, paddingLeft: 22, marginBottom: 20 },
  link: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  footer: { maxWidth: 1120, margin: "0 auto", padding: 24, borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", color: "#64748b" },
}
