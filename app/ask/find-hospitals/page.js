import { redirect } from "next/navigation"

export const metadata = {
  title: "Medpact Ask | Healthcare Discovery in India",
  robots: { index: false, follow: false },
}

export default function FindHospitalsPage() {
  redirect("/")
}
