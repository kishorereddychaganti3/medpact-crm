import Link from "next/link"
import { notFound } from "next/navigation"
import { medicalTreatmentGuides } from "../../../../data/medical-treatment-guides"

const SITE_URL = "https://care.medpact.in"

export function generateStaticParams() {
  return medicalTreatmentGuides.map((guide) => ({ slug: guide.slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const guide = medicalTreatmentGuides.find((item) => item.slug === slug)
  if (!guide) return { title: "Treatment guide | Medpact Care" }

  return {
    title: `${guide.title}: Patient Guide for Treatment in India`,
    description: `${guide.description} Learn what records may help, questions to discuss with your clinician and planning considerations for treatment in India.`,
    alternates: { canonical: `/treatment-guides/${guide.slug}` },
    openGraph: {
      type: "article",
      url: `${SITE_URL}/treatment-guides/${guide.slug}`,
      title: `${guide.title} | Medpact Care`,
      description: guide.description,
    },
  }
}

export default async function TreatmentGuideDetailPage({ params }) {
  const { slug } = await params
  const guide = medicalTreatmentGuides.find((item) => item.slug === slug)
  if (!guide) notFound()

  const pageUrl = `${SITE_URL}/treatment-guides/${guide.slug}`
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "MedicalWebPage",
    "@id": `${pageUrl}#webpage`,
    url: pageUrl,
    name: `${guide.title} — patient information`,
    description: guide.description,
    lastReviewed: "2026-12-17",
    publisher: {
      "@type": "Organization",
      name: "Medpact Care",
      url: SITE_URL,
    },
    audience: { "@type": "MedicalAudience", audienceType: "Patient" },
    about: { "@type": "MedicalProcedure", name: guide.title },
  }

  return (
    <main className="guide-detail">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <style>{`
        *{box-sizing:border-box}
        body{margin:0;background:#f6f8f6;color:#17211f;font-family:Arial,sans-serif}
        a{color:inherit}
        .wrap{width:min(980px,calc(100% - 40px));margin:auto}
        .nav{padding:22px 0;border-bottom:1px solid #dce4df}
        .nav a{color:#164d42;text-decoration:none;font-size:13px;font-weight:800}
        .hero{padding:72px 0 50px;background:radial-gradient(circle at 85% 10%,#e1ebe4,transparent 32%)}
        .eyebrow{color:#9a763b;text-transform:uppercase;letter-spacing:1.7px;font-size:10px;font-weight:800}
        h1,h2{font-family:Georgia,serif;font-weight:500}
        h1{font-size:clamp(42px,6vw,66px);line-height:1.03;letter-spacing:-1.5px;margin:16px 0}
        h2{font-size:32px;margin:0 0 14px}
        .lead{max-width:780px;color:#64716b;font-size:16px;line-height:1.8}
        .notice{margin-top:25px;padding:16px 19px;background:#fff;border-left:3px solid #b28a43;color:#59665f;font-size:12px;line-height:1.75}
        .section{padding:42px 0;border-bottom:1px solid #dce4df}
        .section p{color:#64716b;font-size:14px;line-height:1.85}
        .list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin-top:20px}
        .item{background:#fff;border:1px solid #dce4df;border-radius:12px;padding:16px;color:#59665f;font-size:13px;line-height:1.7}
        .cta{margin:40px 0 60px;padding:30px;border-radius:18px;background:#164d42;color:#fff}
        .cta h2{color:#fff}
        .cta p{max-width:700px;color:#d7e4dc;font-size:13px;line-height:1.8}
        .cta a{display:inline-block;margin-top:10px;padding:13px 18px;border-radius:30px;background:#fff;color:#164d42;text-decoration:none;font-size:12px;font-weight:800}
        .source{display:inline-block;margin-top:12px;color:#164d42;font-size:12px;font-weight:800;text-underline-offset:4px}
        .footer{padding:24px 0 40px;color:#7b8780;font-size:11px;line-height:1.8;border-top:1px solid #dce4df}
        @media(max-width:650px){.hero{padding:48px 0 35px}.list{grid-template-columns:1fr}.wrap{width:calc(100% - 30px)}h2{font-size:28px}}
      `}</style>
      <header className="nav"><div className="wrap"><Link href="/treatment-guides">← All treatment guides</Link></div></header>
      <section className="hero"><div className="wrap">
        <div className="eyebrow">{guide.category} · Patient education</div>
        <h1>{guide.title}</h1>
        <p className="lead">{guide.description}</p>
        <div className="notice"><strong>Medical information:</strong> This page is for general education only. It does not diagnose a condition or recommend a procedure. A qualified clinician who has reviewed the patient's history and investigations must explain individual options, benefits, risks and suitability.</div>
      </div></section>
      <section className="section"><div className="wrap">
        <div className="eyebrow">Discuss with your treating team</div>
        <h2>Questions worth asking</h2>
        <p>Use these prompts to prepare for a consultation. The right questions will depend on the diagnosis, medical history and the proposed care plan.</p>
        <div className="list">{guide.questions.map((item,i)=><div className="item" key={item}><strong>{String(i+1).padStart(2,"0")}</strong> &nbsp;{item}</div>)}</div>
      </div></section>
      <section className="section"><div className="wrap">
        <div className="eyebrow">Prepare for an initial review</div>
        <h2>Records that may help</h2>
        <p>Share only the information requested through an appropriate, secure channel. Do not stop or change medicines to prepare for travel unless the treating clinician instructs you to do so.</p>
        <div className="list">{guide.records.map((item,i)=><div className="item" key={item}><strong>{String(i+1).padStart(2,"0")}</strong> &nbsp;{item}</div>)}</div>
      </div></section>
      <section className="section"><div className="wrap">
        <div className="eyebrow">Planning across borders</div>
        <h2>Think beyond the procedure</h2>
        <p>Before committing to travel, ask the treating team to explain the proposed plan, alternatives, risks, likely hospital stay, rehabilitation requirements, possible additional costs and the follow-up arrangements after returning home. Travel timing and fitness to fly must be decided by the treating clinician, not by a travel coordinator.</p>
        <p>For general information about risks associated with medical travel, infection prevention, communication and continuity of care, read the <a href="https://wwwnc.cdc.gov/travel/page/medical-tourism" target="_blank" rel="noreferrer">CDC medical tourism guidance</a>.</p>
        <a className="source" href={guide.source} target="_blank" rel="noreferrer">{guide.sourceLabel} ↗</a>
      </div></section>
      <section className="wrap"><div className="cta">
        <h2>Need help organising an enquiry?</h2>
        <p>Medpact can help organise the information flow, communicate enquiries and coordinate practical next steps where arrangements are confirmed. Diagnosis and treatment decisions remain with the treating doctors and hospitals.</p>
        <a href={`https://wa.me/919505417890?text=${encodeURIComponent(`Hello Medpact, I would like to enquire about ${guide.title} and treatment options in India.`)}`} target="_blank" rel="noreferrer">Contact Medpact ↗</a>
      </div></section>
      <footer className="footer"><div className="wrap">Educational summary based on the linked public source. Source content may change; check the original publication and discuss your own case with a qualified clinician. Content checked 17 December 2026. This page is not a substitute for medical advice.</div></footer>
    </main>
  )
}
