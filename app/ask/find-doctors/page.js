import Link from "next/link"
import Link from "next/link"

const site = "https://ask.medpact.in"

function JsonLd({ data }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }} />
}

function PageShell({ eyebrow, title, intro, children }) {
  return (
    <main style={{ minHeight: "100vh", background: "#f5f8f7", color: "#18333a", fontFamily: "Arial, sans-serif" }}>
      <JsonLd data={{ "@context": "https://schema.org", "@type": "Organization", name: "Medpact Healthcare Private Limited", url: site }} />
      <header style={{ maxWidth: 1100, margin: "0 auto", padding: "22px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", gap: 20 }}>
        <Link href="/" aria-label="Medpact Ask home"><img src="/medpact-recruitment-logo.png" alt="Medpact Healthcare Private Limited" width="190" height="76" style={{ width: 175, height: "auto", objectFit: "contain" }} /></Link>
        <Link href="/chat" style={{ background: "#0d5554", color: "white", padding: "12px 18px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>Ask Medpact</Link>
      </header>
      <section style={{ background: "linear-gradient(135deg,#09212b,#123f47)", color: "#f4fbf8", padding: "64px 24px 70px" }}>
        <div style={{ maxWidth: 940, margin: "0 auto" }}>
          <p style={{ color: "#8de0cb", letterSpacing: 2, fontSize: 11, fontWeight: 700 }}>{eyebrow}</p>
          <h1 style={{ fontSize: "clamp(34px,5vw,54px)", lineHeight: 1.12, letterSpacing: -1.5, maxWidth: 850 }}>{title}</h1>
          <p style={{ maxWidth: 790, color: "#c0d6d5", fontSize: 18, lineHeight: 1.8 }}>{intro}</p>
        </div>
      </section>
      <article style={{ maxWidth: 940, margin: "0 auto", padding: "42px 24px 70px", fontSize: 16, lineHeight: 1.85 }}>
        {children}
        <section style={{ marginTop: 42, padding: 26, background: "#e7f2ee", borderRadius: 14 }}>
          <h2 style={{ marginTop: 0, color: "#123f47" }}>Not sure where to start?</h2>
          <p>Tell Medpact Ask what kind of care you are looking for. It can help explain relevant medical specialties and the next steps in finding care. It does not diagnose conditions or replace a qualified healthcare professional.</p>
          <Link href="/chat" style={{ display: "inline-block", background: "#0d5554", color: "white", padding: "13px 20px", borderRadius: 8, textDecoration: "none", fontWeight: 700 }}>Start a conversation</Link>
        </section>
        <nav aria-label="Explore Medpact Ask" style={{ display: "flex", flexWrap: "wrap", gap: 18, borderTop: "1px solid #dbe6e1", marginTop: 38, paddingTop: 22 }}>
          <Link href="/find-doctors">Find doctors</Link>
          <Link href="/find-hospitals">Find hospitals</Link>
          <Link href="/medical-specialties">Medical specialties</Link>
          <Link href="/">Medpact Ask home</Link>
        </nav>
      </article>
    </main>
  )
}

const sectionStyle = { background: "white", border: "1px solid #e1eae5", borderRadius: 12, padding: 22, margin: "18px 0" }

export const metadata = {
  title: "Find Doctors in India | Understand Medical Specialties | Medpact Ask",
  description: "Learn how to identify the medical specialty relevant to the care you are seeking. Medpact Ask helps people navigate doctor discovery in India.",
  alternates: { canonical: "/find-doctors" },
  openGraph: { title: "Find Doctors in India | Medpact Ask", description: "A practical starting point for understanding medical specialties and navigating doctor discovery in India.", url: site + "/find-doctors", siteName: "Medpact Ask", type: "article" },
  robots: { index: true, follow: true },
}
export default function FindDoctorsPage() {
  const faq = [
    ["How do I know which type of doctor to look for?", "The relevant specialty depends on the concern and the type of care needed. Medpact Ask can explain common specialty roles as a navigation aid, but it cannot diagnose or determine which clinician is right for an individual."],
    ["Can Medpact Ask confirm a doctor's availability or qualifications?", "No live doctor directory is currently connected to Medpact Ask. Do not rely on the assistant for current availability, credentials, fees or hospital affiliations. Confirm these details directly with the provider or institution."],
    ["Can I use Medpact Ask in Telugu or Hindi?", "The assistant is designed to support English, Telugu and Hindi conversations."]
  ]
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q,a])=>({ "@type":"Question", name:q, acceptedAnswer:{ "@type":"Answer", text:a } })) }
  return <PageShell eyebrow="DOCTOR DISCOVERY · INDIA" title="Find the right type of doctor in India" intro="Choosing where to begin can be confusing. Understanding medical specialties is a useful first step when you are looking for healthcare. Medpact Ask helps you explore that starting point in everyday language.">
    <JsonLd data={schema} />
    <h2>Start by understanding the medical specialty</h2>
    <p>Doctors often focus on particular areas of medicine. A primary care doctor may help with general health concerns and guide further evaluation. A specialist focuses on a defined area of medicine. The appropriate route depends on the individual situation, and only a qualified clinician can assess personal health needs.</p>
    <div style={sectionStyle}><h2>What to check when choosing a doctor</h2><ul><li>Relevant specialty and clinical experience for the care being sought.</li><li>Current registration and credentials, checked through appropriate official sources.</li><li>Hospital or clinic location and whether the service is offered there.</li><li>Consultation process, fees and appointment availability, confirmed directly.</li><li>Language and accessibility needs.</li></ul></div>
    <h2>Explore medical specialties</h2>
    <p>Learn what different specialties generally focus on before continuing your search.</p>
    <p><Link href="/medical-specialties">Explore the medical specialties guide →</Link></p>
    <h2>How Medpact Ask can help</h2>
    <p>You can describe the kind of care you are trying to find, mention your preferred city and ask for a plain-language explanation of relevant specialties. Medpact Ask is a healthcare navigation tool, not a doctor, diagnostic service or emergency service. It does not currently provide a verified live doctor shortlist.</p>
    <h2>Frequently asked questions</h2>
    {faq.map(([q,a])=><section key={q} style={sectionStyle}><h3>{q}</h3><p>{a}</p></section>)}
  </PageShell>
}
