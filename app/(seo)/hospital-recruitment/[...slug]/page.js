import Link from "next/link";
import { notFound } from "next/navigation";
import { INDIA_STATES, INDIA_CITIES, HOSPITAL_RECRUITMENT_SERVICES } from "../../../../lib/seo/locations";
import { absoluteUrl } from "../../../../lib/seo/slug";

export const dynamic = "force-static";

export function generateStaticParams() {
  const paths = new Set([
    ...INDIA_STATES.map(([slug]) => slug),
    ...INDIA_CITIES.map(([slug]) => slug),
    ...HOSPITAL_RECRUITMENT_SERVICES.map((item) => item.slug),
  ]);
  return [...paths].map((slug) => ({ slug: [slug] }));
}

function resolveHospitalPage(slugs) {
  if (!Array.isArray(slugs) || slugs.length !== 1) return null;
  const slug = slugs[0];

  const service = HOSPITAL_RECRUITMENT_SERVICES.find((item) => item.slug === slug);
  if (service) {
    return {
      type: "service",
      slug,
      name: service.title,
      description: service.description,
      path: `/hospital-recruitment/${slug}`,
      label: service.roles,
    };
  }

  const city = INDIA_CITIES.find(([citySlug]) => citySlug === slug);
  if (city) {
    return {
      type: "city",
      name: city[1],
      state: city[2],
      path: `/hospital-recruitment/${slug}`,
      description: `Medpact welcomes recruitment enquiries from hospitals and healthcare organisations in ${city[1]}, ${city[2]}. Share your doctor staffing requirements, including specialty, experience, number of positions and expected joining timeline, so the recruitment team can understand your needs.`,
    };
  }

  const state = INDIA_STATES.find(([stateSlug]) => stateSlug === slug);
  if (state) {
    return {
      type: "state",
      name: state[1],
      path: `/hospital-recruitment/${slug}`,
      description: `Medpact welcomes doctor recruitment enquiries from hospitals and healthcare organisations across ${state[1]}. Share the required specialties, experience expectations, number of positions and preferred joining timeline to discuss your staffing requirement.`,
    };
  }
  return null;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const page = resolveHospitalPage(slug);
  if (!page) return { title: "Hospital Recruitment | Medpact", robots: { index: false, follow: true } };

  const title = page.type === "service"
    ? `${page.name} for Hospitals in India | Medpact`
    : `Doctor Recruitment Services for Hospitals in ${page.name} | Medpact`;
  const description = page.description;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(page.path) },
    // Only the two distinct service pages are intended for indexing.
    // Broad city/state pages remain crawlable but are not index targets.
    robots: { index: page.type === "service", follow: true },
    openGraph: { title, description, url: absoluteUrl(page.path), type: "website" },
  };
}

export default async function HospitalRecruitmentLocationPage({ params }) {
  const { slug } = await params;
  const page = resolveHospitalPage(slug);
  if (!page) notFound();

  const isSpecialist = page.type === "service" && page.slug === "specialist-doctors";
  const isConsultant = page.type === "service" && page.slug === "consultant-doctors";
  const heading = page.type === "service"
    ? page.name
    : `Doctor Recruitment Services for Hospitals in ${page.name}`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: heading,
    serviceType: page.type === "service" ? page.name : "Healthcare and doctor recruitment",
    provider: {
      "@type": "Organization",
      name: "Medpact Healthcare Private Limited",
      url: "https://www.medpact.in",
    },
    areaServed: page.type === "city"
      ? { "@type": "City", name: page.name }
      : page.type === "state"
        ? { "@type": "State", name: page.name }
        : { "@type": "Country", name: "India" },
    url: absoluteUrl(page.path),
  };

  return (
    <main style={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <header style={styles.header}>
        <Link href="/" style={styles.brand}>Medpact</Link>
        <nav style={styles.nav}>
          <Link href="/doctor-jobs" style={styles.navLink}>Doctor Opportunities</Link>
          <Link href="/hospital-recruitment" style={styles.navLink}>Recruitment in India</Link>
          <Link href="/contact" style={styles.navButton}>Contact Medpact</Link>
        </nav>
      </header>

      <section style={styles.hero}>
        <p style={styles.eyebrow}>HEALTHCARE RECRUITMENT · INDIA</p>
        <h1 style={styles.heading}>{heading}</h1>
        <p style={styles.lead}>{page.description}</p>
        <Link href="/contact" style={styles.primary}>Discuss a Recruitment Requirement</Link>
      </section>

      <section style={styles.content}>
        {page.type === "service" ? (
          <>
            <h2 style={styles.h2}>Understanding your {isSpecialist ? "specialist doctor" : "consultant doctor"} requirement</h2>
            <p style={styles.p}>
              {isSpecialist
                ? "Hospitals may need specialist doctors for a particular department, service line or clinical team. A clear role brief helps establish the qualification, specialty and experience profile being sought. Medpact invites hospitals to share the details for an initial recruitment discussion."
                : "Consultant-level hiring requirements can differ by department, seniority, clinical responsibilities and hospital setting. A detailed brief helps clarify the consultant profile, experience expectations and joining requirements before recruitment discussions proceed."}
            </p>

            <div style={styles.panel}>
              <h2 style={styles.h2}>Details to include in your hiring brief</h2>
              <ul style={styles.list}>
                <li>Specialty, department and exact role title.</li>
                <li>Required qualification and relevant professional registration.</li>
                <li>Expected years of experience and role seniority.</li>
                <li>Hospital location and number of vacancies.</li>
                <li>Clinical responsibilities, duty pattern and reporting structure.</li>
                <li>Expected compensation range, if available, and joining timeline.</li>
              </ul>
            </div>

            <h2 style={styles.h2}>A clear recruitment discussion</h2>
            <p style={styles.p}>
              After receiving the requirement, the Medpact team can discuss the role brief and possible recruitment next steps. Candidate suitability, credentials and clinical competence must be assessed and verified by the hiring hospital as part of its own selection process. The hospital retains responsibility for interviews, credential verification and the final hiring decision.
            </p>
            <div style={styles.panel}>
              <h2 style={styles.h2}>Start a hospital recruitment enquiry</h2>
              <p style={styles.p}>Share the department, location, qualification, experience criteria and expected joining date. Including a contact person and preferred time to connect can help the team follow up on the enquiry.</p>
              <Link href="/contact" style={styles.primary}>Submit Hospital Enquiry</Link>
            </div>
          </>
        ) : (
          <>
            <h2 style={styles.h2}>Share your doctor staffing requirement</h2>
            <p style={styles.p}>To help understand your requirement, please be ready to share the medical specialty, number of positions, qualification and experience expectations, work location and expected joining timeline.</p>
            <div style={styles.panel}>
              <h2 style={styles.h2}>How the enquiry process works</h2>
              <ol style={styles.list}>
                <li>Share your hospital or healthcare organisation's recruitment requirement.</li>
                <li>Provide the role, specialty, experience and location details.</li>
                <li>Discuss the requirement and possible next steps with the Medpact team.</li>
              </ol>
              <Link href="/contact" style={styles.link}>Contact the Medpact team →</Link>
            </div>
          </>
        )}

        <h2 style={styles.h2}>Explore recruitment coverage</h2>
        <div style={styles.links}>
          {INDIA_STATES.map(([stateSlug, stateName]) => (
            <Link key={stateSlug} href={`/hospital-recruitment/${stateSlug}`} style={styles.locationLink}>{stateName}</Link>
          ))}
          {INDIA_CITIES.map(([citySlug, cityName]) => (
            <Link key={citySlug} href={`/hospital-recruitment/${citySlug}`} style={styles.locationLink}>{cityName}</Link>
          ))}
        </div>
        <h2 style={{ ...styles.h2, marginTop: 34 }}>Recruitment specialities</h2>
        <div style={styles.links}>
          {HOSPITAL_RECRUITMENT_SERVICES.map((service) => (
            <Link key={service.slug} href={`/hospital-recruitment/${service.slug}`} style={styles.locationLink}>{service.title}</Link>
          ))}
        </div>
      </section>

      <footer style={styles.footer}>
        <Link href="/doctor-jobs">Doctor jobs across India</Link>
        <Link href="/vacancies">Browse vacancies</Link>
        <Link href="/">Medpact home</Link>
      </footer>
    </main>
  );
}

const styles = {
  page: { minHeight: "100vh", background: "#f8fafc", color: "#172033", fontFamily: "Arial, sans-serif" },
  header: { maxWidth: 1120, margin: "0 auto", padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20, flexWrap: "wrap" },
  brand: { color: "#123b68", fontSize: 24, fontWeight: 800, textDecoration: "none" },
  nav: { display: "flex", alignItems: "center", gap: 18, flexWrap: "wrap" },
  navLink: { color: "#334155", textDecoration: "none", fontWeight: 600 },
  navButton: { background: "#123b68", color: "#fff", padding: "11px 18px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  hero: { background: "#eaf2fb", padding: "72px 24px 78px", textAlign: "center" },
  eyebrow: { color: "#27649b", fontSize: 12, fontWeight: 800, letterSpacing: 2 },
  heading: { maxWidth: 900, margin: "16px auto", fontSize: "clamp(32px, 5vw, 50px)", lineHeight: 1.12, color: "#123b68" },
  lead: { maxWidth: 820, margin: "0 auto 28px", fontSize: 17, lineHeight: 1.85, color: "#475569" },
  primary: { display: "inline-block", background: "#123b68", color: "#fff", padding: "14px 22px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  content: { maxWidth: 1050, margin: "0 auto", padding: "52px 24px 65px" },
  h2: { color: "#123b68", fontSize: 25, margin: "0 0 16px" },
  p: { color: "#475569", fontSize: 16, lineHeight: 1.85 },
  panel: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 28, margin: "32px 0" },
  list: { color: "#475569", lineHeight: 2, paddingLeft: 22, marginBottom: 20 },
  link: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  links: { display: "flex", flexWrap: "wrap", gap: 10 },
  locationLink: { color: "#1764a0", background: "#eff6ff", borderRadius: 20, padding: "8px 13px", textDecoration: "none", fontSize: 14, fontWeight: 600 },
  footer: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22, padding: 25, borderTop: "1px solid #e2e8f0" },
};
