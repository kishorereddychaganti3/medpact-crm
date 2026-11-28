import Link from "next/link"
import { buildPageMetadata } from "../../../seo/metadata"
import { HOSPITAL_RECRUITMENT_KEYWORDS } from "../../../seo/keywords"
import { organizationSchema, websiteSchema } from "../../../seo/schema"
import { getHospitalEnquiryLink } from "../../../lib/seo/hospitalEnquiry"

export const metadata = buildPageMetadata({
  title: "Medpact for Hospitals | Doctor Vacancy Platform in India",
  description:
    "Discover Medpact, an India-focused platform where doctors explore job vacancies. Hospitals interested in the platform can contact Medpact to discuss sharing doctor vacancy information.",
  path: "/hospital-recruitment",
  keywords: HOSPITAL_RECRUITMENT_KEYWORDS,
})

export default function HospitalRecruitmentPage() {
  const schemas = [organizationSchema(), websiteSchema()]
  const enquiry = getHospitalEnquiryLink()

  return (
    <main style={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schemas) }} />
      <header style={styles.header}>
        <Link href="/" style={styles.brand}>Medpact</Link>
        <nav style={styles.nav} aria-label="Main navigation">
          <Link href="/doctor-jobs" style={styles.navLink}>Doctor Jobs</Link>
          <Link href="/vacancies" style={styles.navLink}>Current Vacancies</Link>
          <Link href={enquiry.href} style={styles.navButton} target={enquiry.isWhatsApp ? "_blank" : undefined} rel={enquiry.isWhatsApp ? "noopener noreferrer" : undefined}>{enquiry.label}</Link>
        </nav>
      </header>

      <section style={styles.hero}>
        <p style={styles.eyebrow}>MEDPACT · FOR HOSPITALS</p>
        <h1 style={styles.heading}>Reach Doctors Exploring Career Opportunities with Medpact</h1>
        <p style={styles.lead}>
          Medpact is a doctor-focused vacancy discovery platform. Doctors use the
          website to explore medical job opportunities by specialty and location.
          Hospitals interested in sharing doctor vacancy information with Medpact
          are welcome to contact our team.
        </p>
        <div style={styles.actions}>
          <Link href={enquiry.href} style={styles.primary} target={enquiry.isWhatsApp ? "_blank" : undefined} rel={enquiry.isWhatsApp ? "noopener noreferrer" : undefined}>{enquiry.label}</Link>
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>About the Medpact platform</h2>
        <p style={styles.p}>
          Medpact publishes doctor vacancy information for doctors who are
          exploring employment opportunities. Public vacancy listings can include
          details such as specialty, location, positions and experience
          requirements, depending on the information available for an opening.
        </p>
        <p style={styles.p}>
          Hospital identities are not displayed in the public vacancy listings.
          Doctors can browse the opportunities and register their interest through
          the Medpact website.
        </p>
      </section>

      <section style={styles.panel}>
        <h2 style={styles.h2}>For hospitals interested in Medpact</h2>
        <p style={styles.p}>
          If your hospital is interested in sharing doctor vacancy information
          through Medpact, contact us to discuss the platform and the details
          required for a vacancy listing.
        </p>
        <p style={styles.p}>
          Medpact's website is a vacancy discovery platform. It does not offer
          candidate screening, candidate shortlisting, interview coordination,
          salary negotiation or placement guarantees.
        </p>
        <Link href={enquiry.href} style={styles.inlineLink} target={enquiry.isWhatsApp ? "_blank" : undefined} rel={enquiry.isWhatsApp ? "noopener noreferrer" : undefined}>{enquiry.label} →</Link>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Explore Medpact</h2>
        <p style={styles.p}>Learn more about the doctor opportunities currently available on the platform.</p>
        <div style={styles.links}>
          <Link href="/doctor-jobs" style={styles.locationLink}>Doctor jobs across India</Link>
          <Link href="/vacancies" style={styles.locationLink}>Browse current vacancies</Link>
        </div>
      </section>

      <footer style={styles.footer}>
        <Link href="/doctor-jobs">Doctor jobs</Link>
        <Link href="/vacancies">Current vacancies</Link>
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
  primary: { display: "inline-block", background: "#123b68", color: "#fff", padding: "14px 22px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  section: { maxWidth: 940, margin: "0 auto", padding: "54px 24px 28px" },
  h2: { color: "#123b68", fontSize: 27, margin: "0 0 16px" },
  p: { color: "#475569", fontSize: 16, lineHeight: 1.85 },
  panel: { maxWidth: 890, margin: "20px auto 30px", padding: 30, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14 },
  inlineLink: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  links: { display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 },
  locationLink: { color: "#1764a0", background: "#eff6ff", borderRadius: 20, padding: "8px 13px", textDecoration: "none", fontSize: 14, fontWeight: 600 },
  footer: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22, padding: 25, borderTop: "1px solid #e2e8f0" },
}
