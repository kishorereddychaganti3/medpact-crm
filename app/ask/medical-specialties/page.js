import MedicalSpecialtiesPageClient from "./MedicalSpecialtiesPageClient"

const site = "https://ask.medpact.in"

export const metadata = {
  title:"Medical Specialties Directory in India | Find the Right Specialist | Medpact Ask",
  description:"Explore 49 medical specialties in India. Understand what cardiology, neurology, ENT, orthopedics, pediatrics and other specialists focus on, then ask Medpact for guidance.",
  alternates:{canonical:"/medical-specialties"},
  openGraph:{title:"Medical Specialties Directory | Medpact Ask",description:"Search medical specialties by name, body system or area of care. Understand each specialty and start a conversation.",url:site+"/medical-specialties",siteName:"Medpact Ask",type:"website"},
  robots:{index:true,follow:true}
}

const specialtyNames = ["General Medicine","Family Medicine","Pediatrics","Geriatrics","Cardiology","Cardiothoracic Surgery","Vascular Surgery","Neurology","Neurosurgery","Psychiatry","Clinical Psychology","Orthopedics","Rheumatology","Physical Medicine & Rehabilitation","Dermatology","Ophthalmology","Otolaryngology (ENT)","Audiology","Endocrinology","Diabetology","Gastroenterology","Hepatology","Nephrology","Urology","Obstetrics & Gynecology","Reproductive Medicine","Pulmonology / Respiratory Medicine","Critical Care Medicine","Medical Oncology","Surgical Oncology","Radiation Oncology","Hematology","Clinical Immunology & Rheumatology","Infectious Diseases","Emergency Medicine","Anesthesiology","Pain Medicine","Palliative Medicine","Radiology / Radiodiagnosis","Pathology","Nuclear Medicine","General Surgery","Plastic & Reconstructive Surgery","Pediatric Surgery","Neonatology","Pediatric Cardiology","Pediatric Neurology","Dental & Maxillofacial Surgery","Public Health & Community Medicine"]

function StructuredData() {
  const data = {
    "@context":"https://schema.org",
    "@type":"CollectionPage",
    name:"Medical Specialties Directory | Medpact Ask",
    description:"Explore medical specialties and areas of care.",
    url:site+"/medical-specialties",
    isPartOf:{"@type":"WebSite","name":"Medpact Ask","url":site},
    mainEntity:{"@type":"ItemList","name":"Medical specialties","numberOfItems":specialtyNames.length,"itemListElement":specialtyNames.map((name,i)=>({"@type":"ListItem",position:i+1,name}))}
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(data)}} />
}

export default function MedicalSpecialtiesPage() {
  return <><StructuredData /><MedicalSpecialtiesPageClient /></>
}
