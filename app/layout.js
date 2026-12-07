
import ClientLayout from "../components/clientLayout"
import GoogleTagManager from "../components/GoogleTagManager"

export const metadata = {
  metadataBase: new URL("https://www.medpact.in"),

  title: {
    default: "Medpact | Doctor Jobs & Hospital Recruitment in India",
    template: "%s | Medpact",
  },

  description:
    "Find doctor job opportunities across India. Medpact connects qualified doctors with hospitals and provides healthcare recruitment services.",

  applicationName: "Medpact",

  alternates: {
    canonical: "/",
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.medpact.in",
    siteName: "Medpact",
    title: "Medpact | Doctor Jobs & Hospital Recruitment in India",
    description:
      "Explore doctor vacancies across India and connect with hospitals through Medpact's healthcare recruitment services.",
  },

  twitter: {
    card: "summary_large_image",
    title: "Medpact | Doctor Jobs & Hospital Recruitment in India",
    description:
      "Find doctor jobs across India and connect with healthcare recruitment opportunities through Medpact.",
  },

  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>
        <GoogleTagManager />
        <ClientLayout>
          {children}
        </ClientLayout>
      </body>
    </html>
  )
}
