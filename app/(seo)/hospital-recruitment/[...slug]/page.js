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
    ? `${page.name} Services for Hospitals in India | Medpact`
    : `Doctor Recruitment Services for Hospitals in ${page.name} | Medpact`;
  const description = page.description;

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(page.path) },
    // These broad location pages currently share largely similar content.
    // Keep existing URLs working, but do not ask Google to index thin variants.
    robots: { index: false, follow: true },
    openGraph: { title, description, url: absoluteUrl(page.path), type: "website" },
  };
}

export default async function HospitalRecruitmentLocationPage({ params }) {
  const { slug } = await params;
  const page = resolveHospitalPage(slug);
  if (!page) notFound();

  const heading = page.type === "service"
    ? page.name
    : `Doctor Recruitment Services for Hospitals in ${page.name}`;

  const schema = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: heading,
    serviceType: "Healthcare and doctor recruitment",
    provider: {
      "@type": "Organization",
      name: "Medpact",
      url: "https://www.medpact.in",
    },
    areaServed: {
      "@type": "Country",
      name: "India",
    },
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
