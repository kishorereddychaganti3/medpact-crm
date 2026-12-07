export const metadata = {
  title: "Doctor Registration | Find Medical Jobs Across India",
  description:
    "Register your doctor profile with Medpact to explore MBBS, MD/MS, specialist and medical officer job opportunities across India.",
  alternates: {
    canonical: "/register",
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.medpact.in/register",
    siteName: "Medpact",
    title: "Doctor Registration | Medpact",
    description:
      "Register your doctor profile with Medpact and explore medical job opportunities across India.",
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function DoctorRegistrationLayout({ children }) {
  return children
}
