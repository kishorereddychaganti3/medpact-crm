
import ClientLayout from "../components/clientLayout"
import GoogleTagManager from "../components/GoogleTagManager"

export const metadata = {
  metadataBase: new URL("https://www.medpact.in"),

  title: {
    default: "Medpact | Doctor Jobs & Hospital Recruitment in India",
    template: "%s",
  },

  description:
    "Find doctor jobs and medical vacancies across India by specialty and city. Medpact helps hospitals recruit qualified doctors and supports doctors exploring career opportunities.",

  applicationName: "Medpact",

  // Use the existing Medpact brand icon for browser tabs and Apple devices.
  icons: {
    icon: [
      {
        url: "/medpact-app-icon-192.png",
        type: "image/png",
        sizes: "192x192",
      },
    ],
    shortcut: "/medpact-app-icon-192.png",
    apple: [
      {
        url: "/medpact-app-icon-192.png",
        type: "image/png",
        sizes: "192x192",
      },
    ],
  },

  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.medpact.in",
    siteName: "Medpact",
    title: "Medpact | Doctor Jobs & Hospital Recruitment in India",
    description:
      "Explore current doctor vacancies across India by specialty and location, or connect with Medpact for hospital doctor recruitment support.",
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
