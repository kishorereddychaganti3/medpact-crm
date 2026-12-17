import Link from "next/link"

export const metadata = {
  title: "Medical Treatment Guides for International Patients",
  description:
    "Understand common treatments considered by international patients travelling to India, what records to prepare, questions to ask clinicians and travel-planning considerations.",
  alternates: { canonical: "/treatment-guides" },
  openGraph: {
    title: "Medical Treatment Guides | Medpact Care",
    description:
      "Patient-friendly starting points for understanding procedures, preparing records and planning treatment travel to India.",
    url: "https://care.medpact.in/treatment-guides",
    type: "website",
  },
}

const guides = [
  {
    title: "Knee replacement",
    category: "Orthopaedics",
    description:
      "Learn why knee replacement may be considered for severe joint damage, how total and partial replacement differ, and what to discuss about rehabilitation.",
    questions: ["What non-surgical options have been tried?", "Would total or partial replacement be considered, and why?", "What rehabilitation and walking support will I need?"],
    records: ["Recent knee X-rays or MRI reports, if available", "Orthopaedic consultation notes", "List of medicines, allergies and other health conditions"],
    source: "https://medlineplus.gov/kneereplacement.html",
    sourceLabel: "MedlinePlus — Knee Replacement",
    slug: "knee-replacement",
  },
  {
    title: "Hip replacement",
    category: "Orthopaedics",
    description:
      "A general introduction to hip joint replacement and the importance of understanding the cause of pain, surgical options and recovery support.",
    questions: ["What is causing the hip damage?", "What implant options are suitable for my situation?", "What mobility aids and physiotherapy may be required?"],
    records: ["Hip X-rays or other imaging", "Previous orthopaedic assessments", "Medication and medical history"],
    source: "https://medlineplus.gov/hipreplacement.html",
    sourceLabel: "MedlinePlus — Hip Replacement",
    slug: "hip-replacement",
  },
  {
    title: "Heart bypass surgery (CABG)",
    category: "Cardiac care",
    description:
      "Understand the purpose of coronary artery bypass grafting and why decisions are made after reviewing coronary anatomy, heart function and overall health.",
    questions: ["What are the alternatives, including medicines or angioplasty?", "Has a heart team reviewed my case?", "What are the individual surgical and recovery risks?"],
    records: ["Coronary angiogram images and report", "Echocardiogram and cardiac test reports", "Medication list and relevant discharge summaries"],
    source: "https://medlineplus.gov/coronaryarterybypasssurgery.html",
    sourceLabel: "MedlinePlus — Coronary Artery Bypass Surgery",
    slug: "cabg-heart-bypass",
  },
  {
    title: "Cataract surgery",
    category: "Eye care",
    description:
      "Learn what a cataract is, how an artificial lens is used during surgery and why lens choice, eye measurements and follow-up matter.",
    questions: ["How is the cataract affecting daily activities?", "Which intraocular lens options are appropriate for my eyes?", "What drops, restrictions and follow-up visits will I need?"],
    records: ["Eye examination and biometry results, if available", "Current glasses prescription", "Eye history, previous procedures and medication list"],
    source: "https://www.nhs.uk/tests-and-treatments/cataract-surgery/",
    sourceLabel: "NHS — Cataract Surgery",
    slug: "cataract-surgery",
  },
  {
    title: "Angioplasty",
    category: "Cardiac care",
    description:
      "A patient-friendly overview of catheter-based treatment that may be used to improve blood flow through narrowed coronary arteries. Suitability is individual.",
    questions: ["What do my angiogram findings show?", "What are the benefits and risks compared with medical treatment or bypass surgery?", "Would a stent and ongoing medicines be required?"],
    records: ["Angiogram images and report", "ECG, echocardiogram and relevant blood tests", "Medication list and previous cardiac discharge summaries"],
    source: "https://medlineplus.gov/angioplasty.html",
    sourceLabel: "MedlinePlus — Angioplasty",
    slug: "angioplasty",
  },
  {
    title: "Spinal fusion",
    category: "Spine care",
    description:
      "Understand the broad purpose of spinal fusion and why imaging, neurological assessment, diagnosis and rehabilitation planning are central to decisions.",
    questions: ["What diagnosis is the proposed surgery intended to address?", "What non-surgical options are reasonable?", "What are the expected mobility limits and rehabilitation needs?"],
    records: ["MRI or CT images and reports", "Neurological and spine specialist notes", "Previous treatment history and medication list"],
    source: "https://medlineplus.gov/ency/article/002968.htm",
    sourceLabel: "MedlinePlus — Spinal Fusion",
    slug: "spinal-fusion",
  },
  {
    title: "Brain tumour surgery and craniotomy",
    category: "Neurosurgery",
    description:
      "Brain tumour care is not one single operation. A specialist team may consider biopsy, partial removal, maximal safe resection, radiotherapy, medicines or a combination depending on tumour type, location and the patient's condition.",
    questions: ["What is the suspected or confirmed tumour type and grade?", "Is the goal biopsy, removal, pressure relief or another form of treatment?", "Which specialists should be involved, and what are the risks to speech, movement, memory or vision?"],
    records: ["MRI brain images in DICOM format and radiology report", "Biopsy and pathology reports, if already performed", "Neurology or neurosurgery notes, medication list and relevant discharge summaries"],
    source: "https://www.cancer.org/cancer/types/brain-spinal-cord-tumors-adults/treating/surgery.html",
    sourceLabel: "American Cancer Society — Surgery for Brain Tumors",
    slug: "brain-tumour-surgery",
  },
  {
    title: "Sleeve gastrectomy",
    category: "Bariatric care",
    description:
      "Sleeve gastrectomy is a weight-loss operation that reduces stomach size. Assessment is multidisciplinary and includes medical, nutritional and long-term lifestyle considerations; it is not suitable for everyone.",
    questions: ["What are the expected benefits, limitations and alternatives?", "What medical, nutritional and psychological assessments are required?", "What long-term diet, supplements and follow-up will be needed?"],
    records: ["Relevant weight and medical history", "Diabetes, blood pressure, sleep and other relevant reports", "Medication list and any previous weight-management or bariatric treatment records"],
    source: "https://medlineplus.gov/ency/article/007435.htm",
    sourceLabel: "MedlinePlus — Vertical Sleeve Gastrectomy",
    slug: "sleeve-gastrectomy",
  },
  {
    title: "Heart valve repair or replacement",
    category: "Cardiac care",
    description:
      "Valve treatment may involve repair or replacement, using different surgical or catheter-based approaches. The choice depends on which valve is affected, the severity of disease and the patient's overall clinical assessment.",
    questions: ["Which valve is affected and how severe is the problem?", "Could repair be possible, or is replacement being considered?", "What are the implications of valve type, blood-thinning medicines and long-term monitoring?"],
    records: ["Echocardiogram images and report", "ECG and other cardiac test reports", "Medication list, prior cardiac procedures and relevant discharge summaries"],
    source: "https://medlineplus.gov/ency/article/002954.htm",
    sourceLabel: "MedlinePlus — Heart Valve Surgery",
    slug: "heart-valve-treatment",
  },
]

const guideFaqs = [
  {
    question: "Can Medpact diagnose my condition or decide which surgery I need?",
    answer: "No. Medpact helps organise enquiries and care coordination. Diagnosis, treatment recommendations, procedure selection and clinical risk assessment must come from qualified treating clinicians.",
  },
  {
    question: "Do I need to send my original medical records?",
    answer: "For an initial enquiry, clear copies of relevant reports and scans may help the clinical team understand what information is available. Follow the receiving hospital's instructions about secure transfer, image formats and any original documents needed.",
  },
  {
    question: "Can I book flights before the treatment plan is confirmed?",
    answer: "It is safer to wait until the treating team has reviewed the case and discussed the proposed plan, likely stay and travel considerations. A clinician must decide when a patient is fit to fly after treatment.",
  },
  {
    question: "Are the treatment guides a promise that a procedure is available through Medpact?",
    answer: "No. The guides are general educational resources. Availability, clinician and hospital options, costs and appointment timing must be confirmed for each individual enquiry.",
  },
]

const travelChecklist = [
  "Ask the treating clinician which original scans, reports and test results are needed for review.",
  "Share a complete medicine list, allergies and relevant medical history.",
  "Request a written treatment plan and itemised estimate, including exclusions and possible additional costs.",
  "Discuss the expected stay, rehabilitation, attendant needs and local accommodation with the care team.",
  "Agree the follow-up plan before travelling, including who to contact if a problem develops after returning home.",
  "Do not book a return flight until the treating clinician has assessed fitness to fly and advised on timing.",
]

export default function TreatmentGuidesPage() {
  return (
    <main className="guides-page">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <style>{`
        * { box-sizing: border-box; }
        body { margin: 0; background: #f6f8f6; color: #17211f; font-family: Arial, sans-serif; }
        a { color: inherit; }
        .wrap { width: min(1120px, calc(100% - 40px)); margin: 0 auto; }
        .top { padding: 24px 0; border-bottom: 1px solid #dce4df; }
        .top a { color: #164d42; text-decoration: none; font-weight: 800; }
        .hero { padding: 76px 0 56px; background: radial-gradient(circle at 85% 10%, #e1ebe4, transparent 32%); }
        .eyebrow { color: #9a763b; text-transform: uppercase; letter-spacing: 1.8px; font-size: 11px; font-weight: 800; }
        h1,h2,h3 { font-family: Georgia, serif; font-weight: 500; }
        h1 { max-width: 820px; margin: 18px 0; font-size: clamp(42px, 6vw, 68px); line-height: 1.02; letter-spacing: -1.8px; }
        .lead { max-width: 760px; color: #64716b; font-size: 17px; line-height: 1.8; }
        .notice { margin-top: 28px; max-width: 850px; padding: 17px 20px; border-left: 3px solid #b28a43; background: #fff; color: #59665f; font-size: 13px; line-height: 1.7; }
        .section { padding: 54px 0; }
        .section h2 { font-size: 38px; margin: 0 0 12px; }
        .sub { color: #6a7770; line-height: 1.7; max-width: 760px; }
        .grid { display: grid; grid-template-columns: repeat(2, minmax(0,1fr)); gap: 16px; margin-top: 28px; }
        .guide { background: white; border: 1px solid #dce4df; border-radius: 18px; padding: 25px; }
        .guide .cat { color: #9a763b; font-size: 10px; font-weight: 800; letter-spacing: 1.2px; text-transform: uppercase; }
        .guide h3 { font-size: 28px; margin: 12px 0; }
        .guide p,.guide li { color: #64716b; font-size: 13px; line-height: 1.7; }
        .guide h4 { font-size: 12px; margin: 20px 0 6px; color: #164d42; }
        .guide ul { padding-left: 18px; margin: 7px 0; }
        .source { display: inline-block; margin-top: 15px; color: #164d42; font-size: 12px; font-weight: 800; text-decoration: underline; text-underline-offset: 3px; }
        .checklist { display: grid; grid-template-columns: repeat(2,minmax(0,1fr)); gap: 12px; margin-top: 24px; }
        .faqList { margin-top: 24px; border-top: 1px solid #dce4df; }
        .faqItem { padding: 18px 2px; border-bottom: 1px solid #dce4df; }
        .faqItem summary { cursor: pointer; color: #164d42; font-weight: 700; line-height: 1.5; }
        .faqItem p { max-width: 820px; color: #64716b; font-size: 13px; line-height: 1.75; }
        .check { background: white; border: 1px solid #dce4df; border-radius: 12px; padding: 16px; color: #59665f; font-size: 13px; line-height: 1.65; }
        .cta { background: #164d42; color: white; border-radius: 22px; padding: 35px; margin: 30px 0 70px; }
        .cta h2 { margin: 0 0 10px; font-size: 34px; }
        .cta p { color: #d7e4dc; max-width: 700px; line-height: 1.7; font-size: 14px; }
        .cta a { display: inline-block; margin-top: 12px; padding: 13px 18px; border-radius: 30px; background: white; color: #164d42; font-weight: 800; font-size: 12px; text-decoration: none; }
        .footer { border-top: 1px solid #dce4df; padding: 24px 0 45px; color: #7b8780; font-size: 11px; line-height: 1.7; }
        @media(max-width:700px) { .hero{padding:52px 0 38px}.grid,.checklist{grid-template-columns:1fr}.guide{padding:21px}.section h2{font-size:32px}.wrap{width:calc(100% - 30px)} }
      `}</style>
      <header className="top"><div className="wrap"><Link href="/medicalneeds">← Medpact Care</Link></div></header>
      <section className="hero"><div className="wrap">
        <div className="eyebrow">Patient education · India</div>
        <h1>Understand the treatment. Prepare for the journey.</h1>
        <p className="lead">Clear starting points for patients and families exploring treatment in India. Learn the purpose of common procedures, prepare useful records and identify questions to discuss with the treating specialist.</p>
        <div className="notice"><strong>Important medical information:</strong> These pages are general education, not diagnosis, medical advice or a treatment recommendation. Only a qualified clinician who has assessed the patient can determine whether a procedure is appropriate, explain individual risks or confirm fitness to travel.</div>
      </div></section>
      <section className="section"><div className="wrap">
        <div className="eyebrow">Explore treatment topics</div><h2>Start with a procedure</h2>
        <p className="sub">The topics below reflect common procedure categories in our initial directory. They are not a claim that Medpact has treated patients for these conditions or has a confirmed hospital or doctor partnership for every procedure.</p>
        <div className="grid">{guides.map((g) => <article className="guide" key={g.slug}>
          <div className="cat">{g.category}</div><h3>{g.title}</h3><p>{g.description}</p>
          <h4>Questions to discuss with your clinician</h4><ul>{g.questions.map((q) => <li key={q}>{q}</li>)}</ul>
          <h4>Records that may help with an initial review</h4><ul>{g.records.map((r) => <li key={r}>{r}</li>)}</ul>
          <a className="source" href={g.source} target="_blank" rel="noreferrer">{g.sourceLabel} ↗</a>
        </article>)}</div>
      </div></section>
      <section className="section" style={{background:"#edf2ee"}}><div className="wrap">
        <div className="eyebrow">Before travelling for care</div><h2>A practical preparation checklist</h2>
        <p className="sub">International treatment planning involves more than the procedure itself. Use this list as a discussion prompt with your treating team.</p>
        <div className="checklist">{travelChecklist.map((item,i)=><div className="check" key={i}><strong>{String(i+1).padStart(2,"0")}</strong> &nbsp;{item}</div>)}</div>
      </div></section>
      <section className="section"><div className="wrap">
        <div className="eyebrow">Common questions</div><h2>Planning treatment abroad</h2>
        <div className="faqList">{guideFaqs.map((item) => <details className="faqItem" key={item.question}>
          <summary>{item.question}</summary><p>{item.answer}</p>
        </details>)}</div>
      </div></section>
      <section className="wrap"><div className="cta">
        <h2>Need help organising the next step?</h2>
        <p>Medpact can help organise the information flow and practical coordination: receiving records, communicating enquiries, requesting available opinions and estimates, and planning travel logistics where arrangements are confirmed. Clinical decisions remain with the treating doctors and hospitals.</p>
        <a href="https://wa.me/919505417890?text=Hello%20Medpact%2C%20I%20would%20like%20help%20understanding%20treatment%20options%20in%20India." target="_blank" rel="noreferrer">Contact Medpact ↗</a>
      </div></section>
      <footer className="footer"><div className="wrap">
        <strong>Sources and scope:</strong> Patient information is adapted into plain-language summaries from the linked public health resources. Read the original source and discuss your own situation with a clinician. Content reviewed for this page on 17 December 2026. Medical information changes; this page is not a substitute for professional assessment. For risks of treatment abroad, travel after procedures and continuity of care, see the <a href="https://wwwnc.cdc.gov/travel/page/medical-tourism" target="_blank" rel="noreferrer">CDC medical tourism guidance</a>.
      </div></footer>
    </main>
  )
}
