export const metadata = {
  metadataBase: new URL("https://ask.medpact.in"),
  title: "Medpact Ask | Find the Right Doctor. Find the Right Hospital.",
  description: "Describe the healthcare you are looking for. Medpact Ask helps you explore relevant medical specialties, doctors and hospitals in a language you are comfortable with.",
  applicationName: "Medpact Ask",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://ask.medpact.in",
    siteName: "Medpact Ask",
    title: "Medpact Ask | Healthcare Decisions, Made Clearer",
    description: "A simpler way to explore relevant doctors, hospitals and healthcare options."
  },
  robots: { index: true, follow: true }
}

export default function AskLayout({ children }) {
  return children
}
