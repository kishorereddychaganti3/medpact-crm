import MedicalSpecialtiesPageClient from "./MedicalSpecialtiesPageClient"

const site = "https://ask.medpact.in"

export const metadata = {
  title:"Medical Specialties Directory in India | Find the Right Specialist | Medpact Ask",
  description:"Explore 49 medical specialties in India. Understand what cardiology, neurology, ENT, orthopedics, pediatrics and other specialists focus on, then ask Medpact for guidance.",
  alternates:{canonical:"/medical-specialties"},
  openGraph:{title:"Medical Specialties Directory | Medpact Ask",description:"Search medical specialties by name, body system or area of care. Understand each specialty and start a conversation.",url:site+"/medical-specialties",siteName:"Medpact Ask",type:"website"},
  robots:{index:true,follow:true}
}

export default function MedicalSpecialtiesPage() {
  return <MedicalSpecialtiesPageClient />
}
