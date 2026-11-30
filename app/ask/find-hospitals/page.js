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
  title: "Find Hospitals in India | Hospital Discovery Guide | Medpact Ask",
  description: "Understand what to consider when looking for a hospital in India, including services, location, credentials and direct confirmation of facilities.",
  alternates: { canonical: "/find-hospitals" },
  openGraph: { title: "Find Hospitals in India | Medpact Ask", description: "A practical guide to navigating hospital discovery in India.", url: site + "/find-hospitals", siteName: "Medpact Ask", type: "article" },
  robots: { index: true, follow: true },
}
export default function FindHospitalsPage() {
  const faq = [
    ["How should I compare hospitals?", "Start by checking whether the hospital provides the service or specialty you are seeking. Confirm the relevant department, clinician credentials, location, costs and current availability directly with the hospital."],
    ["Does Medpact Ask show verified hospital listings?", "A live, verified hospital directory is not currently connected. Medpact Ask must not be treated as confirmation of hospital services, accreditation, quality, pricing or availability."],
    ["Should I use an online assistant during an emergency?", "No. Do not delay urgent care to use this website. In India, call 112 or go to the nearest emergency department if someone may be experiencing a medical emergency."]
  ]
  const schema = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map(([q,a])=>({ "@type":"Question", name:q, acceptedAnswer:{ "@type":"Answer", text:a } })) }
  return <PageShell eyebrow="HOSPITAL DISCOVERY · INDIA" title="A clearer starting point for finding hospitals in India" intro="Hospital discovery involves more than choosing a name. Consider the service required, the location, the relevant department and the information you should confirm directly before visiting.">
    <JsonLd data={schema} />
    <h2>What to consider when looking for a hospital</h2>
    <div style={sectionStyle}><ul><li><strong>Services and departments:</strong> Confirm that the hospital currently provides the service you need.</li><li><strong>Qualified professionals:</strong> Ask which clinicians provide the service and verify their credentials through appropriate sources.</li><li><strong>Location and access:</strong> Consider travel, accessibility and support for the patient.</li><li><strong>Costs:</strong> Request current estimates and clarify what is included.</li><li><strong>Availability:</strong> Confirm directly whether the relevant department and clinician can see you.</li></ul></div>
    <h2>Understand the specialty first</h2>
    <p>If you are unsure which department to contact, learning about medical specialties may help you prepare questions for a healthcare professional.</p>
    <p><Link href="/medical-specialties">Read the medical specialties guide →</Link></p>
    <h2>How Medpact Ask supports hospital discovery</h2>
    <p>Medpact Ask helps explain healthcare terminology and explore possible specialty pathways in English, Telugu and Hindi. It does not currently maintain a live verified hospital directory, rank hospitals or confirm clinical quality, accreditation, services, fees or appointment availability.</p>
    <h2>Frequently asked questions</h2>
    {faq.map(([q,a])=><section key={q} style={sectionStyle}><h3>{q}</h3><p>{a}</p></section>)}
  </PageShell>
}
