export const metadata = {
  metadataBase: new URL("https://ask.medpact.in"),
  title: {
    default: "Medpact Ask | Healthcare Discovery in India",
    template: "%s",
  },
  description: "Explore medical specialties, doctors and hospitals in India with Medpact Ask in English, Telugu and Hindi.",
  applicationName: "Medpact Ask",
  keywords: [
    "find doctors in India",
    "find hospitals in India",
    "medical specialists near me",
    "healthcare assistant India",
    "find the right medical specialist",
    "doctor and hospital discovery",
    "healthcare guidance in Telugu",
    "healthcare guidance in Hindi",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://ask.medpact.in/",
    siteName: "Medpact Ask",
    title: "Medpact Ask | Healthcare Discovery in India",
    description: "Explore medical specialties, doctors and hospitals in India in English, Telugu and Hindi.",
    images: [{ url: "/medpact-recruitment-logo-transparent.svg", width: 600, height: 240, alt: "Medpact Healthcare Private Limited" }],
  },
  twitter: {
    card: "summary",
    title: "Medpact Ask | Healthcare Discovery in India",
    description: "Explore medical specialties, doctors and hospitals with Medpact Ask.",
    images: ["/medpact-recruitment-logo-transparent.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
}

function AskStructuredData() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Medpact Healthcare Private Limited",
      url: "https://ask.medpact.in/",
      logo: "https://ask.medpact.in/medpact-recruitment-logo-transparent.svg",
      sameAs: [
        "https://www.instagram.com/medpact2026/",
        "https://www.facebook.com/profile.php?id=100063756290281",
        "https://www.youtube.com/channel/UChHMO4idzjP55UUWJ7f0lwQ",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Medpact Ask",
      url: "https://ask.medpact.in/",
      inLanguage: ["en-IN", "te-IN", "hi-IN"],
      description: "Healthcare discovery assistant helping people explore relevant medical specialties, doctors and hospitals.",
    },
    {
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "Medpact Ask",
      url: "https://ask.medpact.in/",
      applicationCategory: "HealthApplication",
      operatingSystem: "Web",
      description: "A multilingual healthcare discovery assistant for exploring medical specialties, doctors and hospitals.",
      inLanguage: ["en", "te", "hi"],
    },
  ]

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export default function AskLayout({ children }) {
  return (
    <>
      <AskStructuredData />
      {children}
    </>
  )
}
