export const metadata = {
  metadataBase: new URL("https://blog.medpact.in"),
  title: {
    default: "Medpact Blog | Healthcare Insights and Updates",
    template: "%s | Medpact Blog",
  },
  description: "Healthcare insights, medical awareness articles and updates from Medpact.",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: "Medpact Blog",
    title: "Medpact Blog | Healthcare Insights and Updates",
    description: "Healthcare insights, medical awareness articles and updates from Medpact.",
    url: "https://blog.medpact.in/",
  },
  icons: {
    icon: [
      { url: "/medpact-app-icon-192.png?v=2", type: "image/png", sizes: "192x192" },
      { url: "/medpact-app-icon-512.png?v=2", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/medpact-app-icon-192.png?v=2",
    apple: [{ url: "/medpact-app-icon-192.png?v=2", type: "image/png", sizes: "192x192" }],
  },
  robots: { index: true, follow: true },
}

function BlogStructuredData() {
  const schema = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Medpact Healthcare Private Limited",
      url: "https://www.medpact.in/",
      sameAs: [
        "https://www.instagram.com/medpact2026/",
        "https://www.facebook.com/profile.php?id=100063756290281",
        "https://www.youtube.com/channel/UChHMO4idzjP55UUWJ7f0lwQ",
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "Blog",
      name: "Medpact Blog",
      url: "https://blog.medpact.in/",
      publisher: {
        "@type": "Organization",
        name: "Medpact Healthcare Private Limited",
        url: "https://www.medpact.in/",
      },
      inLanguage: "en-IN",
    },
  ]

  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
}

export default function BlogLayout({ children }) {
  return (
    <>
      <BlogStructuredData />
      {children}
    </>
  )
}
