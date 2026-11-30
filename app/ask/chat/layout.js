export const metadata = {
  title: "Healthcare Assistant | Medpact Ask",
  description: "Continue your healthcare discovery conversation with Medpact Ask.",
  alternates: {
    canonical: "https://ask.medpact.in/chat",
  },
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
}

export default function AskChatLayout({ children }) {
  return children
}
