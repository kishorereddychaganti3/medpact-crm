import { createClient } from "@supabase/supabase-js"

const SITE_URL = "https://care.medpact.in"

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Medical Treatment in India | Medpact Care",
    template: "%s | Medpact Care",
  },
  description:
    "Explore medical treatments, specialist doctors and hospitals in India. Medpact Care helps international patients organise enquiries, compare options and coordinate care journeys.",
  applicationName: "Medpact Care",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Medpact Care",
    title: "Medical Treatment in India | Medpact Care",
    description:
      "Explore treatment guides, medical procedures, specialist and hospital information in India. Contact Medpact Care to coordinate an initial enquiry.",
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
