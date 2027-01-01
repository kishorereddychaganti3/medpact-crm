import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicVacancies } from "../../../../lib/seo/getPublicVacancies";
import { INDIA_STATES, INDIA_CITIES } from "../../../../lib/seo/locations";
import { absoluteUrl, toSeoSlug, titleCase } from "../../../../lib/seo/slug";

export const dynamic = "force-dynamic";

function resolveDoctorPage(slugs, vacancies) {
  if (!Array.isArray(slugs) || slugs.length < 1 || slugs.length > 2) return null;

  const [first, second] = slugs;
  const state = INDIA_STATES.find(([slug]) => slug === first);
  const city = INDIA_CITIES.find(([slug]) => slug === first);

  if (slugs.length === 1) {
    if (state) {
      return {
        type: "state",
        name: state[1],
        vacancies: vacancies.filter((v) => toSeoSlug(v.state) === first),
        path: `/doctor-jobs/${first}`,
      };
    }

    const matchingCity = city
      ? city[1]
      : vacancies.find((v) => toSeoSlug(v.city) === first)?.city;

    if (!matchingCity) return null;

    return {
      type: "city",
      name: matchingCity,
      vacancies: vacancies.filter((v) => toSeoSlug(v.city) === first),
      path: `/doctor-jobs/${first}`,
    };
  }

  const matchingVacancy = vacancies.find(
    (v) => toSeoSlug(v.city) === first && toSeoSlug(v.specialty) === second
  );
  const matchingCity = city?.[1] || matchingVacancy?.city;

  if (!matchingCity || !matchingVacancy) return null;

  const matchingSpecialty = matchingVacancy.specialty;

  return {
    type: "city-specialty",
    city: matchingCity,
    specialty: matchingSpecialty,
    vacancies: vacancies.filter(
      (v) => toSeoSlug(v.city) === first && toSeoSlug(v.specialty) === second
    ),
    path: `/doctor-jobs/${first}/${second}`,
  };
}

async function getPageData(slugs) {
  const result = await getPublicVacancies();
  if (result.error) return { error: result.error, page: null };
  return { error: "", page: resolveDoctorPage(slugs, result.vacancies || []), vacancies: result.vacancies || [] };
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const { error, page } = await getPageData(slug);

  if (error || !page || page.vacancies.length === 0) {
    return {
      title: "Doctor Jobs | Medpact",
      robots: { index: false, follow: true },
    };
  }

  const isHyderabadCity = page.type === "city" && page.name.toLowerCase() === "hyderabad";
  const isPuriCity = page.type === "city" && page.name.toLowerCase() === "puri";
  const isAndhraPradeshState = page.type === "state" && page.name.toLowerCase() === "andhra pradesh";
  const cityRecord = INDIA_CITIES.find(([citySlug]) => citySlug === slug[0]);
  const isAndhraPradeshCity = page.type === "city" && cityRecord?.[2] === "Andhra Pradesh";
  const cityTitle = isAndhraPradeshCity ? page.name : "";

  const rawTitle =
    isHyderabadCity
      ? "Doctor Jobs in Hyderabad | Current Vacancies | Medpact"
      : isPuriCity
        ? "Doctor Jobs in Puri, Odisha | Medpact"
        : isAndhraPradeshState
        ? "Doctor Jobs in Andhra Pradesh | Medpact"
        : isAndhraPradeshCity
          ? `Doctor Jobs in ${cityTitle} | Medpact`
          : page.type === "state"
            ? `Doctor Jobs in ${page.name} | Medpact`
            : page.type === "city"
              ? `Doctor Jobs in ${page.name} | Vacancies | Medpact`
              : `${page.specialty} Jobs in ${page.city} | Medpact`;

  const title = rawTitle.length <= 60
    ? rawTitle
    : rawTitle.slice(0, 57).replace(/\\s+\\S*$/, "") + "…";

  const rawDescription =
    isHyderabadCity
      ? "Find doctor vacancies in Hyderabad by specialty. Review current role details and register your profile with Medpact to express interest."
      : isPuriCity
        ? "Explore current doctor vacancies in Puri, Odisha. Review active roles, specialty and experience details, then register your profile with Medpact."
        : isAndhraPradeshState
        ? "Explore current doctor vacancies across Andhra Pradesh by city and specialty. Review open roles and register with Medpact."
        : isAndhraPradeshCity
          ? `Explore current doctor vacancies in ${cityTitle}, Andhra Pradesh. Review open roles by specialty and register with Medpact.`
          : page.type === "city-specialty"
            ? `Explore current ${page.specialty} doctor jobs in ${page.city}. Review available vacancy details and register with Medpact.`
            : `Explore current doctor vacancies in ${page.name}. Review active roles, specialty and experience details, then register your profile with Medpact.`;

  const description = rawDescription.length <= 155
    ? rawDescription
    : rawDescription.slice(0, 152).replace(/\\s+\\S*$/, "") + "…";

  return {
    title,
    description,
    alternates: { canonical: absoluteUrl(page.path) },
    openGraph: { title, description, url: absoluteUrl(page.path), type: "website" },
  };
}

export default async function DoctorLocationJobsPage({ params }) {
  const { slug } = await params;
  const { error, page, vacancies: allVacancies = [] } = await getPageData(slug);

  if (!error && (!page || page.vacancies.length === 0)) notFound();

  if (error) {
    return (
      <main style={styles.page}>
        <header style={styles.header}>
          <Link href="/" style={styles.brand}>Medpact</Link>
          <nav style={styles.nav}>
            <Link href="/doctor-jobs" style={styles.navLink}>Doctor Jobs in India</Link>
            <Link href="/vacancies" style={styles.navLink}>All Vacancies</Link>
          </nav>
        </header>
        <section style={styles.content}>
          <h1 style={styles.heading}>Doctor vacancies</h1>
          <p style={styles.notice}>Current vacancy information is temporarily unavailable. Please visit the vacancies page or try again later.</p>
          <Link href="/vacancies" style={styles.apply}>Browse all vacancies →</Link>
        </section>
      </main>
    );
  }

  const isHyderabadCity = page.type === "city" && page.name.toLowerCase() === "hyderabad";
  const isAndhraPradeshState = page.type === "state" && page.name.toLowerCase() === "andhra pradesh";
  const cityRecord = INDIA_CITIES.find(([citySlug]) => citySlug === slug[0]);
  const isAndhraPradeshCity = page.type === "city" && cityRecord?.[2] === "Andhra Pradesh";

  const heading =
    page.type === "state"
      ? `Doctor Jobs in ${page.name}`
      : page.type === "city"
        ? `Doctor Jobs in ${page.name}`
        : `${page.specialty} Jobs in ${page.city}`;

  const description =
    page.type === "city-specialty"
      ? `Current ${page.specialty} opportunities listed for ${page.city}. Vacancy information below is based on open requirements available on Medpact.`
      : `Explore open medical vacancies listed for ${page.name}. Availability can change as hospitals update their recruitment requirements.`;

  const specialties = [...new Set(page.vacancies.map((v) => v.specialty).filter(Boolean))].sort();
  const relatedLocations = [...new Map(
    allVacancies
      .filter((vacancy) => vacancy.city && toSeoSlug(vacancy.city) !== toSeoSlug(page.city || page.name))
      .map((vacancy) => [toSeoSlug(vacancy.city), vacancy.city])
  ).entries()].sort((a, b) => a[1].localeCompare(b[1])).slice(0, 12);
  const locationLabel = page.type === "city-specialty"
    ? page.specialty + " jobs in " + page.city
    : "doctor jobs in " + page.name;
  const cityContent = {
    hyderabad: {
      intro: "Hyderabad's large healthcare market includes multi-specialty hospitals, specialty centres and teaching institutions. Doctors considering a move can use this page to review the active requirements Medpact is currently permitted to display, then assess each role against their qualifications, clinical experience and preferred practice setting.",
      candidate: "Before applying, prepare an updated CV, recognised medical qualifications, applicable registration details, current designation, total and post-qualification experience, notice period and expected compensation. Share only accurate information so the recruitment team can assess role fit.",
      employer: "Hospitals hiring in Hyderabad should specify the department, consultant or specialist level, required qualifications, experience, number of openings, duty structure and joining timeline. Clear requirements help Medpact understand the brief and coordinate relevant profiles.",
    },
    vijayawada: {
      intro: "Vijayawada is an important healthcare centre in coastal Andhra Pradesh. Doctors exploring opportunities here can review the live requirements listed below and compare each opening with their specialty, experience, preferred responsibilities and joining availability.",
      candidate: "Keep your updated CV, medical qualifications, registration information, specialty, experience summary, notice period and preferred role ready. Apply only to openings that match your training and professional scope.",
      employer: "Hospitals in Vijayawada can share the specialty, qualification, experience range, number of positions, duty pattern and expected joining date when discussing a doctor recruitment requirement with Medpact.",
    },
    guntur: {
      intro: "Guntur serves patients from across the surrounding region and has a varied healthcare ecosystem. This page brings together active doctor requirements listed for Guntur so candidates can review available roles without relying on outdated or closed vacancy announcements.",
      candidate: "For a useful application, provide your current CV, qualifications, medical registration, specialty, experience, present location and expected joining date. The hospital's final selection depends on its own credential checks and interview process.",
      employer: "Healthcare employers in Guntur can make their recruitment brief clearer by stating the department, role level, mandatory qualifications, experience, workload expectations and recruitment timeline.",
    },
    tanuku: {
      intro: "This page focuses on doctor vacancies listed for Tanuku, Andhra Pradesh. The openings shown are drawn from Medpact's current public requirements; availability can change when an employer updates or closes a position.",
      candidate: "Candidates should check the role's specialty and experience expectations carefully and keep their CV, qualifications, registration details and joining availability ready before expressing interest.",
      employer: "Hospitals and healthcare organisations in Tanuku can share the role, specialty, required experience, number of positions and preferred joining timeline to help Medpact understand their staffing needs.",
    },
    anantapur: {
      intro: "For doctors considering opportunities in Anantapur, this page provides a location-focused view of active requirements shared for public display. Review the details of each opening and confirm the role's responsibilities and terms directly during the recruitment process.",
      candidate: "Prepare a concise CV with your qualifications, registration, specialty, clinical experience, current location and notice period. Make sure the information is current and can be supported during credential verification.",
      employer: "To discuss doctor hiring in Anantapur, hospitals can provide the department, qualification criteria, experience range, position count, duty requirements and anticipated joining date.",
    },
    ongole: {
      intro: "This page helps doctors explore active medical vacancies listed for Ongole, Andhra Pradesh. Listings reflect the public requirements currently available through Medpact and may change as employers revise their hiring needs.",
      candidate: "Review the specialty and experience requirements before applying. An updated CV, medical qualifications, registration information and realistic joining availability help the recruitment team understand your profile.",
      employer: "Hospitals in Ongole can outline the specialty, role seniority, qualifications, experience, number of vacancies and expected joining timeline when submitting a recruitment enquiry.",
    },
    puri: {
      intro: "Doctors exploring opportunities in Puri, Odisha can use this page to check the active medical vacancies currently listed by Medpact. Always confirm the scope of practice, responsibilities, employment terms and joining expectations before proceeding.",
      candidate: "Keep your CV, qualifications, registration details, specialty, relevant experience and notice period ready. The hiring hospital will determine its own interview, credential-verification and selection requirements.",
      employer: "Hospitals in Puri can share the specialty, role level, mandatory qualifications, experience expectations, number of positions and joining timeline to help clarify their recruitment brief.",
    },
    bhubaneswar: {
      intro: "Bhubaneswar is a key healthcare and education centre in Odisha. Doctors looking at roles in the city can use the active vacancy listings below to identify opportunities relevant to their specialty and professional experience.",
      candidate: "Prepare your CV, qualifications, registration details, specialty, clinical experience and joining availability. Review each role carefully and provide complete, accurate information when registering interest.",
      employer: "Hospitals in Bhubaneswar can describe the department, position level, qualification criteria, experience range, duty pattern and joining timeline when approaching Medpact for recruitment support.",
    },
    kakinada: {
      intro: "This page brings together current doctor vacancies listed for Kakinada, Andhra Pradesh. Use the live listings to review the specialties and role details currently available, noting that openings may change as employers update their requirements.",
      candidate: "An updated CV, medical qualifications, registration information, specialty, experience and notice period will help the recruitment team understand your profile and assess alignment with a listed role.",
      employer: "Hospitals in Kakinada can provide the specialty, qualification and experience criteria, number of positions, duty expectations and expected joining date to make their hiring requirement clear.",
    },
  };
  const cityKey = toSeoSlug(page.type === "city-specialty" ? page.city : page.name);
  const localContent = page.type === "city" ? cityContent[cityKey] : null;
  const displayedSpecialties = specialties.length ? specialties.join(", ") : "specialties requested by employers";
  const hyderabadFaqs = [
    {
      question: `How can I apply for ${locationLabel} through Medpact?`,
      answer: "Review the active vacancy details on this page, register your doctor profile and express interest in roles that match your specialty, experience and preferred location.",
    },
    {
      question: `Which specialties have current openings in ${page.type === "city-specialty" ? page.city : page.name}?`,
      answer: specialties.length
        ? "The current listings include: " + specialties.join(", ") + ". Availability can change as hospitals update or close requirements."
        : "Specialty availability changes as hospitals update their requirements. Check the live vacancy listings on this page for current roles.",
    },
    {
      question: "What information should I prepare before applying?",
      answer: "Keep your updated CV, qualifications, registrations, specialty details, experience history, current location and preferred joining timeline ready. Share documents only through the official Medpact registration or recruitment channels.",
    },
  ];
  const breadcrumbName = page.type === "city-specialty"
    ? page.specialty + " Jobs in " + page.city
    : "Doctor Jobs in " + page.name;
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: "https://www.medpact.in/" },
      { "@type": "ListItem", position: 2, name: "Doctor Jobs in India", item: "https://www.medpact.in/doctor-jobs" },
      { "@type": "ListItem", position: 3, name: breadcrumbName, item: absoluteUrl(page.path) },
    ],
  };

  const structuredData = [
    breadcrumbSchema,
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: hyderabadFaqs.map((item) => ({
        "@type": "Question",
        name: item.question,
        acceptedAnswer: { "@type": "Answer", text: item.answer },
      })),
    },
  ];

  return (
    <main style={styles.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <header style={styles.header}>
        <Link href="/" style={styles.brand}>Medpact</Link>
        <nav style={styles.nav}>
          <Link href="/doctor-jobs" style={styles.navLink}>Doctor Jobs in India</Link>
          <Link href="/vacancies" style={styles.navLink}>All Vacancies</Link>
          <Link href="/register" style={styles.navButton}>Register</Link>
        </nav>
      </header>

      <section style={styles.hero}>
        <p style={styles.eyebrow}>MEDICAL CAREERS · INDIA</p>
        <h1 style={styles.heading}>{heading}</h1>
        <p style={styles.lead}>{description}</p>
        <p style={styles.count}>{page.vacancies.length} currently open {page.vacancies.length === 1 ? "vacancy" : "vacancies"}</p>
        <Link href="/register" style={styles.primary}>Register Your Doctor Profile</Link>
      </section>

      <section style={styles.content}>
        {page.type === "state" && (
          <section style={styles.panel}>
            <h2 style={styles.h2}>Doctor vacancies across {page.name}</h2>
            <p style={styles.notice}>
              Explore current doctor and medical professional opportunities listed across {page.name}.
              The vacancy information below is drawn from Medpact's open requirements that are enabled
              for public display. Review the specialty, city, positions and experience details available
              for each listing. Availability changes as employers update or close requirements.
            </p>
            {(() => {
              const stateCities = [...new Map(
                page.vacancies
                  .filter((vacancy) => vacancy.city)
                  .map((vacancy) => [toSeoSlug(vacancy.city), vacancy.city])
              ).entries()].filter(([citySlug]) => citySlug).sort((a, b) => a[1].localeCompare(b[1]));
              return stateCities.length > 0 ? (
                <>
                  <h3 style={styles.subheading}>Cities with current listings</h3>
                  <div style={styles.tags}>
                    {stateCities.map(([citySlug, cityName]) => (
                      <Link key={citySlug} href={"/doctor-jobs/" + citySlug} style={styles.tag}>
                        Doctor jobs in {cityName}
                      </Link>
                    ))}
                  </div>
                </>
              ) : null;
            })()}
            {specialties.length > 0 && (
              <>
                <h3 style={styles.subheading}>Specialties currently listed</h3>
                <div style={styles.tags}>
                  {specialties.map((specialty) => (
                    <span key={specialty} style={styles.tag}>{specialty}</span>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
        {isAndhraPradeshCity && (
          <section style={styles.panel}>
            <h2 style={styles.h2}>
              {isAndhraPradeshState
                ? "Doctor vacancies across Andhra Pradesh"
                : `Doctor vacancies in ${page.name}`}
            </h2>
            <p style={styles.notice}>
              {isAndhraPradeshState
                ? "Explore currently listed doctor and medical professional opportunities across Andhra Pradesh. Open requirements may be available in cities such as Vijayawada, Visakhapatnam, Guntur, Tenali, Tirupati, Nellore and other locations. The vacancy cards on this page are generated only from active requirements shared with Medpact; availability changes as employers update their needs."
                : `Explore current doctor and medical professional opportunities listed for ${page.name}, Andhra Pradesh. Review the specialty, location, positions and experience details available for each active requirement. Listings are shown only when an open requirement is available for this location.`}
            </p>
            {isAndhraPradeshState && (
              <div style={styles.tags}>
                {[...new Map(page.vacancies
                  .filter((vacancy) => vacancy.city)
                  .map((vacancy) => [toSeoSlug(vacancy.city), vacancy.city]))
                  .entries()]
                  .filter(([citySlug]) => citySlug)
                  .map(([citySlug, cityName]) => (
                    <Link key={citySlug} href={"/doctor-jobs/" + citySlug} style={styles.tag}>
                      Doctor jobs in {cityName}
                    </Link>
                  ))}
              </div>
            )}
          </section>
        )}
        {isHyderabadCity && (
          <section style={styles.panel}>
            <h2 style={styles.h2}>Doctor vacancies in Hyderabad</h2>
            <p style={styles.notice}>
              Explore current medical job opportunities listed for Hyderabad, Telangana.
              The openings shown below are drawn from Medpact's active requirements.
              Review the specialty, location and experience information available for
              each role, then register your doctor profile to express interest in a
              suitable opportunity. Vacancy availability may change as requirements
              are updated.
            </p>
            {specialties.length > 0 && (
              <>
                <h3 style={styles.subheading}>Specialties with current listings</h3>
                <div style={styles.tags}>
                  {specialties.map((specialty) => (
                    <Link
                      key={specialty}
                      href={"/doctor-jobs/hyderabad/" + toSeoSlug(specialty)}
                      style={styles.tag}
                    >
                      {specialty} jobs in Hyderabad
                    </Link>
                  ))}
                </div>
              </>
            )}
          </section>
        )}
        {error ? (
          <p style={styles.notice}>{error}</p>
        ) : (
          <>
            {page.type === "city" && specialties.length > 1 && (
              <section style={styles.panel}>
                <h2 style={styles.h2}>Browse specialties</h2>
                <div style={styles.tags}>
                  {specialties.map((specialty) => (
                    <Link
                      key={specialty}
                      href={`/doctor-jobs/${toSeoSlug(page.type === "city" ? page.name : page.vacancies[0].city)}/${toSeoSlug(specialty)}`}
                      style={styles.tag}
                    >
                      {specialty}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            <h2 style={styles.h2}>Open doctor vacancies</h2>
            <div style={styles.cards}>
              {page.vacancies.map((vacancy) => (
                <article key={vacancy.id} style={styles.card}>
                  <h3 style={styles.cardTitle}>{vacancy.specialty || vacancy.title || "Medical Professional"}</h3>
                  <p style={styles.location}>{[vacancy.city, vacancy.state].filter(Boolean).join(", ")}</p>
                  <div style={styles.details}>
                    {vacancy.positions != null && <span>Positions: {vacancy.positions}</span>}
                    {vacancy.experienceRequired != null && <span>Experience: {String(vacancy.experienceRequired)}</span>}
                  </div>
                  <Link href="/register" style={styles.apply}>Register interest →</Link>
                </article>
              ))}
            </div>
            {localContent && (
              <section style={styles.panel}>
                <h2 style={styles.h2}>Doctor career opportunities in {page.name}</h2>
                <p style={styles.notice}>{localContent.intro}</p>
                <h3 style={styles.subheading}>Current specialties and role matching</h3>
                <p style={styles.notice}>
                  {page.vacancies.length > 0
                    ? `The active listings currently include ${displayedSpecialties}. Check each vacancy card for the role's available position and experience details.`
                    : `There are no public openings to display at the moment. Requirements can change, so check back for newly listed roles in ${page.name}.`}
                </p>
                <h3 style={styles.subheading}>What doctors should prepare</h3>
                <p style={styles.notice}>{localContent.candidate}</p>
                <h3 style={styles.subheading}>Doctor recruitment support for hospitals</h3>
                <p style={styles.notice}>{localContent.employer}</p>
                {isHyderabadCity && (
                  <>
                    <h3 style={styles.subheading}>How recruitment coordination works in Hyderabad</h3>
                    <ol style={styles.notice}>
                      <li>Share the role brief, including specialty, qualification, experience, duties and expected joining timeline.</li>
                      <li>Medpact reviews the requirement and coordinates relevant doctor profiles for consideration, subject to candidate availability and fit.</li>
                      <li>The hospital conducts its own interviews, credential verification and clinical assessment before making a hiring decision.</li>
                    </ol>
                    <p style={styles.notice}>
                      Doctors can register their profile to express interest in suitable Hyderabad opportunities. Registration does not guarantee shortlisting or appointment; each hospital controls its own selection process.
                    </p>
                  </>
                )}
                <div style={styles.tags}>
                  <Link href="/register" style={styles.tag}>Register as a doctor</Link>
                  <Link href="/hospital-recruitment" style={styles.tag}>Hospital recruitment services</Link>
                  <Link href="/contact" style={styles.tag}>Contact Medpact</Link>
                </div>
              </section>
            )}
            <section style={styles.panel}>
              <h2 style={styles.h2}>Frequently asked questions about {locationLabel}</h2>
              {hyderabadFaqs.map((item) => (
                <div key={item.question} style={styles.faqItem}>
                  <h3 style={styles.faqQuestion}>{item.question}</h3>
                  <p style={styles.notice}>{item.answer}</p>
                </div>
              ))}
            </section>
            <p style={styles.privacy}>Hospital identities are not displayed in public vacancy listings. Vacancy details may change as requirements are updated. Check this page for the latest open requirements and register your interest in suitable opportunities.</p>
            <section style={styles.panel}>
              <h2 style={styles.h2}>Continue exploring doctor jobs</h2>
              <p style={styles.notice}>Browse the national doctor-jobs directory or explore other locations with current vacancy information.</p>
              <div style={styles.tags}>
                <Link href="/doctor-jobs" style={styles.tag}>Doctor jobs across India</Link>
                <Link href="/vacancies" style={styles.tag}>All current vacancies</Link>
                <Link href="/register" style={styles.tag}>Register your doctor profile</Link>
                {relatedLocations.map(([slug, cityName]) => (
                  <Link key={slug} href={"/doctor-jobs/" + slug} style={styles.tag}>Doctor jobs in {cityName}</Link>
                ))}
              </div>
            </section>
          </>
        )}
      </section>

      <footer style={styles.footer}>
        <Link href="/doctor-jobs">Doctor jobs across India</Link>
        <Link href="/hospital-recruitment">Hospital recruitment services</Link>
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
  hero: { background: "#eaf2fb", padding: "65px 24px 72px", textAlign: "center" },
  eyebrow: { color: "#27649b", fontSize: 12, fontWeight: 800, letterSpacing: 2 },
  heading: { maxWidth: 900, margin: "16px auto", fontSize: "clamp(32px, 5vw, 50px)", lineHeight: 1.12, color: "#123b68" },
  lead: { maxWidth: 780, margin: "0 auto 14px", fontSize: 17, lineHeight: 1.8, color: "#475569" },
  count: { color: "#123b68", fontWeight: 700, marginBottom: 22 },
  primary: { display: "inline-block", background: "#123b68", color: "#fff", padding: "14px 22px", borderRadius: 8, textDecoration: "none", fontWeight: 700 },
  content: { maxWidth: 1050, margin: "0 auto", padding: "48px 24px 65px" },
  h2: { color: "#123b68", fontSize: 26, margin: "0 0 20px" },
  subheading: { color: "#123b68", fontSize: 18, margin: "22px 0 12px" },
  faqItem: { padding: "14px 0", borderTop: "1px solid #e2e8f0" },
  faqQuestion: { color: "#123b68", fontSize: 17, margin: "0 0 8px" },
  cards: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 280px), 1fr))", gap: 18 },
  card: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 22 },
  cardTitle: { color: "#123b68", fontSize: 19, margin: "0 0 8px" },
  location: { color: "#475569", margin: "0 0 16px" },
  details: { display: "flex", gap: 12, flexWrap: "wrap", color: "#475569", fontSize: 14, marginBottom: 18 },
  apply: { color: "#1764a0", fontWeight: 700, textDecoration: "none" },
  privacy: { color: "#64748b", fontSize: 13, lineHeight: 1.7, marginTop: 28 },
  panel: { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 22, marginBottom: 35 },
  tags: { display: "flex", flexWrap: "wrap", gap: 10 },
  tag: { color: "#1764a0", background: "#eff6ff", borderRadius: 20, padding: "8px 13px", textDecoration: "none", fontSize: 14, fontWeight: 600 },
  notice: { color: "#475569", lineHeight: 1.7 },
  footer: { display: "flex", justifyContent: "center", flexWrap: "wrap", gap: 22, padding: 25, borderTop: "1px solid #e2e8f0" },
};

function titleCaseUnused(value) {
  return titleCase(value);
}
