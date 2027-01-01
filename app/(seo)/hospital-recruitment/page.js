import Link from "next/link"
import { buildPageMetadata } from "../../../seo/metadata"
import { HOSPITAL_RECRUITMENT_KEYWORDS } from "../../../seo/keywords"
import { organizationSchema, websiteSchema } from "../../../seo/schema"
import { getHospitalEnquiryLink } from "../../../lib/seo/hospitalEnquiry"

export const metadata = buildPageMetadata({
  title: "Doctor Recruitment Services for Hospitals in India | Medpact",
  description:
    "Medpact supports hospitals with doctor recruitment, candidate matching and interview coordination. Share your specialist or consultant hiring requirements across India.",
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
          Medpact supports hospitals with doctor recruitment requirements, from
          understanding the role brief and matching relevant doctor profiles to
          coordinating recruitment and interview steps. Hospitals can share
          specialist and consultant hiring needs across India. The hiring hospital
          retains responsibility for clinical assessment, credential verification
          and the final appointment decision.
        </p>
        <div style={styles.actions}>
          <Link href={enquiry.href} style={styles.primary} target={enquiry.isWhatsApp ? "_blank" : undefined} rel={enquiry.isWhatsApp ? "noopener noreferrer" : undefined}>{enquiry.label}</Link>
        </div>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Doctor recruitment support for hospitals</h2>
        <p style={styles.p}>
          Hospitals need clear, timely information when planning consultant and specialist doctor hiring.
          Medpact invites hospitals and healthcare organisations to share their current doctor vacancy
          requirements so the team can understand the roles, locations and experience criteria involved.
        </p>
        <p style={styles.p}>
          Recruitment enquiries may cover consultants, medical specialists and doctors across clinical
          and surgical departments. Each requirement should be described accurately, including mandatory
          qualifications, relevant experience, position count and expected joining timeline.
        </p>
      </section>

      <section style={styles.panel}>
        <h2 style={styles.h2}>What to include in a doctor hiring requirement</h2>
        <ul style={styles.bulletList}>
          <li>Specialty, department and consultant or specialist role level.</li>
          <li>Required medical qualifications and applicable registration.</li>
          <li>Minimum experience and any essential clinical skills.</li>
          <li>Hospital location, number of positions and duty expectations.</li>
          <li>Expected compensation range, if approved for sharing, and joining timeline.</li>
        </ul>
        <p style={styles.p}>
          Providing these details helps Medpact understand the requirement and discuss suitable next steps.
          Hospitals remain responsible for credential verification, clinical assessment, interviews and
          final hiring decisions.
        </p>
        <Link href={enquiry.href} style={styles.inlineLink} target={enquiry.isWhatsApp ? "_blank" : undefined} rel={enquiry.isWhatsApp ? "noopener noreferrer" : undefined}>{enquiry.label} →</Link>
      </section>

      <section style={styles.section}>
        <h2 style={styles.h2}>Doctor recruitment roles and specialties</h2>
        <p style={styles.p}>Hospitals can enquire about recruitment needs for roles such as:</p>
        <div style={styles.links}>
          <Link href="/hospital-recruitment/specialist-doctors" style={styles.locationLink}>Specialist doctor recruitment</Link>
          <Link href="/hospital-recruitment/consultant-doctors" style={styles.locationLink}>Consultant doctor recruitment</Link>
        </div>
        <h2 style={{ ...styles.h2, marginTop: 30 }}>Hospital recruitment enquiries across India</h2>
        <p style={styles.p}>
          Medpact welcomes enquiries from hospitals across India. Share the actual vacancy location and
          role details so the team can understand your requirement; location pages are not a statement
          that a particular vacancy or candidate is currently available.
        </p>
        <div style={styles.links}>
          <Link href="/hospital-recruitment/andhra-pradesh" style={styles.locationLink}>Andhra Pradesh</Link>
          <Link href="/hospital-recruitment/telangana" style={styles.locationLink}>Telangana</Link>
          <Link href="/hospital-recruitment/odisha" style={styles.locationLink}>Odisha</Link>
          <Link href="/hospital-recruitment/karnataka" style={styles.locationLink}>Karnataka</Link>
          <Link href="/hospital-recruitment/tamil-nadu" style={styles.locationLink}>Tamil Nadu</Link>
        </div>
      </section>

      <section style={styles.panel}>
        <h2 style={styles.h2}>How a hospital recruitment enquiry works</h2>
        <ol style={styles.bulletList}>
          <li>Contact Medpact with the hospital's doctor staffing requirement.</li>
          <li>Share the specialty, qualifications, experience, location and joining expectations.</li>
          <li>Discuss the requirement and confirm the appropriate next steps with the Medpact team.</li>
        </ol>
        <p style={styles.p}>
          Medpact does not guarantee candidate availability, hiring outcomes or placement timelines.
          Hospitals make independent decisions on interviews, credential checks and appointments.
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
  bulletList: { color: "#475569", fontSize: 16, lineHeight: 2, paddingLeft: 24 },
  panel: { maxWidth: 890, margin: "20px auto 30px", padding: 30, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14 },
  inlineLink: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  links: { display: "flex", flexWrap: "wrap", gap: 10, marginTop: 18 },
  locationLink: { color: "#1764a0", background: "#eff6ff", borderRadius: 20, padding: "8px 13px", textDecoration: "none", fontSize: 14, fontWeight: 600 },
  footer: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22, padding: 25, borderTop: "1px solid #e2e8f0" },
}
