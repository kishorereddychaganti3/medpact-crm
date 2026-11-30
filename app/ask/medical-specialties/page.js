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
  title: "Medical Specialties Guide | Understand Doctor Types | Medpact Ask",
  description: "An introductory guide to common medical specialties and the broad areas of care they focus on, to help you navigate healthcare conversations in India.",
  alternates: { canonical: "/medical-specialties" },
  openGraph: { title: "Medical Specialties Guide | Medpact Ask", description: "Understand common medical specialties and the broad areas of care they focus on.", url: site + "/medical-specialties", siteName: "Medpact Ask", type: "article" },
  robots: { index: true, follow: true },
}
const specialties = [
  ["Cardiology","Heart and blood-vessel health."],
  ["Neurology","The brain, spinal cord and nervous system."],
  ["Orthopedics","Bones, joints, muscles and the supporting movement system."],
  ["Dermatology","Skin, hair and nail conditions."],
  ["Gastroenterology","The digestive system, including the stomach and intestines."],
  ["Pulmonology","The lungs and respiratory system."],
  ["Endocrinology","Hormones and glands that regulate body functions."],
  ["Nephrology","Kidney health and kidney-related conditions."],
  ["Urology","The urinary system and male reproductive system."],
  ["Pediatrics","Health care for infants, children and adolescents."],
  ["Obstetrics and Gynecology","Pregnancy, childbirth and reproductive health."],
  ["Ophthalmology","Eye health and vision-related conditions."],
  ["ENT (Otolaryngology)","Ear, nose and throat conditions."],
  ["Psychiatry","Mental health assessment and treatment by qualified medical professionals."],
  ["General Medicine","Broad adult medical care and coordination of further evaluation."]
]
export default function MedicalSpecialtiesPage() {
  const itemList = { "@context":"https://schema.org", "@type":"ItemList", name:"Common medical specialties", itemListElement:specialties.map(([name,description],i)=>({ "@type":"ListItem", position:i+1, item:{ "@type":"Thing", name, description } })) }
  return <PageShell eyebrow="HEALTHCARE EXPLAINED" title="Understand common medical specialties" intro="Medical specialties describe different areas of clinical practice. This introductory guide explains their broad focus so you can have a more informed conversation when seeking care. It is not a tool for self-diagnosis or choosing treatment.">
    <JsonLd data={itemList} />
    <h2>Common medical specialties</h2>
    <p>The descriptions below are intentionally broad. Specialty boundaries and services can vary by clinician and healthcare institution.</p>
    <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(240px,1fr))", gap:14 }}>
      {specialties.map(([name,description])=><section key={name} style={sectionStyle}><h3 style={{marginTop:0,color:"#124e4d"}}>{name}</h3><p style={{marginBottom:0}}>{description}</p></section>)}
    </div>
    <h2 style={{marginTop:34}}>How to use this guide</h2>
    <p>Use these descriptions to understand terminology and prepare questions. A medical professional should assess individual symptoms and decide what evaluation or care is appropriate. If you are uncertain where to begin, a primary care or general medicine clinician may be able to guide you.</p>
  </PageShell>
}
