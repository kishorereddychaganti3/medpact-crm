import Link from "next/link"
import SpecialtyExplorer from "./SpecialtyExplorer"

const site = "https://ask.medpact.in"
const specialtyNames = [
  "General Medicine","Family Medicine","Pediatrics","Geriatrics","Cardiology","Cardiothoracic Surgery","Vascular Surgery","Neurology","Neurosurgery","Psychiatry","Clinical Psychology","Orthopedics","Rheumatology","Physical Medicine & Rehabilitation","Dermatology","Ophthalmology","Otolaryngology (ENT)","Audiology","Endocrinology","Diabetology","Gastroenterology","Hepatology","Nephrology","Urology","Obstetrics & Gynecology","Reproductive Medicine","Pulmonology / Respiratory Medicine","Critical Care Medicine","Medical Oncology","Surgical Oncology","Radiation Oncology","Hematology","Clinical Immunology & Rheumatology","Infectious Diseases","Emergency Medicine","Anesthesiology","Pain Medicine","Palliative Medicine","Radiology / Radiodiagnosis","Pathology","Nuclear Medicine","General Surgery","Plastic & Reconstructive Surgery","Pediatric Surgery","Neonatology","Pediatric Cardiology","Pediatric Neurology","Dental & Maxillofacial Surgery","Public Health & Community Medicine"
]

function StructuredData() {
  const data = {
    "@context":"https://schema.org",
    "@type":"CollectionPage",
    name:"Medical Specialties Directory | Medpact Ask",
    description:"Explore medical specialties, their areas of care and ways to ask Medpact about finding the right specialist.",
    url:site+"/medical-specialties",
    isPartOf:{"@type":"WebSite","name":"Medpact Ask","url":site},
    mainEntity:{"@type":"ItemList","name":"Medical specialties","numberOfItems":specialtyNames.length,"itemListElement":specialtyNames.map((name,i)=>({"@type":"ListItem",position:i+1,name}))}
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data)}} />
}

export const metadata = {
  title:"Medical Specialties Directory in India | Find the Right Specialist | Medpact Ask",
  description:"Explore 49 medical specialties in India. Understand what cardiology, neurology, ENT, orthopedics, pediatrics and other specialists focus on, then ask Medpact for guidance.",
  alternates:{canonical:"/medical-specialties"},
  openGraph:{title:"Medical Specialties Directory | Medpact Ask",description:"Search medical specialties by name, body system or area of care. Understand each specialty and start a conversation.",url:site+"/medical-specialties",siteName:"Medpact Ask",type:"website"},
  robots:{index:true,follow:true}
}

export default function MedicalSpecialtiesPage() {
  return (
    <main className="specialties-page">
      <StructuredData />
      <header className="specialties-header">
        <Link href="/" className="specialties-brand" aria-label="Medpact Ask home"><img src="/medpact-recruitment-logo-transparent.svg" alt="Medpact Healthcare" width="205" height="82"/></Link>
        <nav aria-label="Main navigation"><Link href="/">Home</Link><Link href="/find-doctors">Find doctors</Link><Link href="/find-hospitals">Find hospitals</Link><Link href="/chat" className="header-ask">Ask Medpact <span>↗</span></Link></nav>
      </header>
      <section className="specialties-hero">
        <div className="hero-glow" />
        <div className="specialties-hero-inner">
          <div className="breadcrumbs"><Link href="/">Home</Link><span>/</span><span>Medical specialties</span></div>
          <span className="specialties-eyebrow"><i/> YOUR GUIDE TO MEDICAL CARE</span>
          <h1>Find the right <em>specialist.</em><br/>Understand your options.</h1>
          <p>Explore medical specialties by name or area of care. Learn what each specialist focuses on, then ask Medpact when you need help deciding where to begin.</p>
          <div className="hero-facts"><span><b>49</b> specialties to explore</span><i/><span>Search by body system or care area</span><i/><span>English · తెలుగు · हिन्दी</span></div>
        </div>
        <div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/>
      </section>
      <SpecialtyExplorer />
      <footer className="specialties-footer"><span>MEDPACT HEALTHCARE INTELLIGENCE</span><nav><Link href="/">Home</Link><Link href="/chat">Ask Medpact</Link><Link href="/find-doctors">Find doctors</Link><Link href="/find-hospitals">Find hospitals</Link></nav><p>Information is educational and does not replace assessment by a qualified healthcare professional.</p></footer>
      <style jsx>{`
        .specialties-page{min-height:100vh;background:radial-gradient(ellipse at 50% 0%,#0c3445 0%,#061923 54%,#04131d 100%);color:#eef9fb;font-family:Arial,Helvetica,sans-serif;overflow:hidden}
        .specialties-header{height:88px;padding:0 clamp(22px,5vw,76px);display:flex;align-items:center;justify-content:space-between;border-bottom:1px solid rgba(103,205,219,.16);background:rgba(2,16,25,.72);position:relative;z-index:5;backdrop-filter:blur(16px)}
        .specialties-brand img{display:block;width:190px;height:66px;object-fit:contain;object-position:left center}
        .specialties-header nav{display:flex;align-items:center;gap:clamp(16px,2.8vw,38px)}.specialties-header nav a{color:#c6dce3;text-decoration:none;font-size:12px;font-weight:650}.specialties-header nav a:hover{color:#5ef0e9}.specialties-header nav .header-ask{padding:12px 18px;border:1px solid rgba(64,225,229,.48);border-radius:99px;color:#dfffff;background:rgba(0,174,191,.1)}.header-ask span{margin-left:8px;color:#48e6e8}
        .specialties-hero{position:relative;isolation:isolate;overflow:hidden;padding:55px 24px 46px;border-bottom:1px solid rgba(87,195,210,.13);background:linear-gradient(110deg,rgba(2,17,27,.97),rgba(4,36,50,.9) 62%,rgba(0,91,111,.22))}
        .specialties-hero-inner{position:relative;z-index:2;max-width:1184px;margin:0 auto}.breadcrumbs{display:flex;gap:10px;align-items:center;color:#7f9faa;font-size:11px;margin-bottom:32px}.breadcrumbs a{color:#93b8c3;text-decoration:none}.specialties-eyebrow{display:flex;align-items:center;gap:10px;color:#8ee8de;font-size:10px;font-weight:800;letter-spacing:2px}.specialties-eyebrow i{width:7px;height:7px;border-radius:50%;background:#4df1e7;box-shadow:0 0 13px #39e7e5}
        .specialties-hero h1{font-size:clamp(42px,6vw,76px);line-height:1.02;letter-spacing:-.065em;font-weight:720;margin:22px 0 20px;max-width:900px;color:#f3fbff}.specialties-hero h1 em{font-style:normal;color:#35e5e4;text-shadow:0 0 32px rgba(20,220,225,.2)}.specialties-hero p{max-width:700px;color:#afc7d0;font-size:16px;line-height:1.8;margin:0}
        .hero-facts{display:flex;align-items:center;gap:18px;flex-wrap:wrap;margin-top:28px;color:#a5c2cc;font-size:11px}.hero-facts b{font-size:17px;color:#51eee7;margin-right:5px}.hero-facts i{height:15px;width:1px;background:rgba(121,202,212,.25)}
        .hero-glow{position:absolute;z-index:0;width:560px;height:560px;right:-70px;top:-280px;border-radius:50%;background:radial-gradient(circle,rgba(0,205,218,.2),transparent 68%);filter:blur(8px)}.hero-orbit{position:absolute;border:1px solid rgba(57,217,225,.13);border-radius:50%;pointer-events:none}.orbit-a{width:600px;height:250px;right:-100px;top:30px;transform:rotate(-23deg)}.orbit-b{width:430px;height:430px;right:5%;top:-200px;border-style:dashed}
        .specialties-footer{border-top:1px solid rgba(99,192,204,.16);padding:28px clamp(22px,5vw,76px) 22px;display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap;color:#7396a2;font-size:9px;letter-spacing:1.5px}.specialties-footer nav{display:flex;gap:20px;flex-wrap:wrap}.specialties-footer nav a{color:#a9c7d0;text-decoration:none;font-size:11px;letter-spacing:0}.specialties-footer p{width:100%;margin:0;color:#6f8c96;font-size:10px;letter-spacing:0}
        @media(max-width:720px){.specialties-header{height:72px;padding:0 17px}.specialties-brand img{width:142px;height:52px}.specialties-header nav{gap:12px}.specialties-header nav a{font-size:10px}.specialties-header nav a:not(.header-ask){display:none}.specialties-hero{padding:36px 20px 32px}.breadcrumbs{margin-bottom:24px}.specialties-hero p{font-size:14px}.hero-facts{gap:10px}.hero-facts i{display:none}.specialties-footer{padding:24px 20px}.specialties-footer nav{gap:13px}}
      `}</style>
    </main>
  )
}
