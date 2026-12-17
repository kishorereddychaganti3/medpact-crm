import { createClient } from "@supabase/supabase-js"

const SITE_URL = "https://care.medpact.in"

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Medical Treatment in India | Medpact Care",
    template: "%s | Medpact Care",
  },
  description:
    "Explore medical treatments, specialists, hospitals and indicative treatment costs in India. Medpact helps international patients review care options and coordinate their treatment journey.",
  applicationName: "Medpact Care",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Medpact Care",
    title: "Medical Treatment in India | Medpact Care",
    description:
      "Explore treatment options, specialists, hospitals and indicative costs in India. Start your medical review with Medpact Care.",
    images: [{ url: "/medicalneeds/medpact-medical-tourism-logo.png", alt: "Medpact Care" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Medical Treatment in India | Medpact Care",
    description:
      "Explore treatment options, specialists, hospitals and indicative costs in India.",
    images: ["/medicalneeds/medpact-medical-tourism-logo.png"],
  },
}

export default function MedicalNeedsLayout({ children }) {
  return children
}
