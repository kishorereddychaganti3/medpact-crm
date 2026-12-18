
"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import Sidebar from "./sidebar"

export default function ClientLayout({ children }) {
  const router = useRouter()
  const pathname = usePathname()
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    const host = window.location.hostname.toLowerCase()

    const isMedicalSite = host === "care.medpact.in"
    const isAskSite = host === "ask.medpact.in"
    const isBlogSite = host === "blog.medpact.in"
    // Content Studio has its own authentication and must not be intercepted
    // by the legacy CRM dashboard login guard.
    const isContentStudio = pathname === "/studio" || pathname.startsWith("/studio/")

    const isRecruitmentSite =
      host === "www.medpact.in" ||
      host === "medpact.in" ||
      pathname === "/recruitment" ||
      pathname.startsWith("/recruitment/")

    if (isMedicalSite || isAskSite || isBlogSite || isRecruitmentSite || isContentStudio || pathname === "/login") {
      setChecked(true)
      return
    }

    const userStr = localStorage.getItem("medpact_user")
    let loggedIn = false

    if (userStr) {
      try {
        const userObj = JSON.parse(userStr)
        loggedIn = Boolean(userObj.username)
      } catch {
        loggedIn = false
      }
    }

    if (!loggedIn) {
      router.replace("/login")
      return
    }

    setChecked(true)
  }, [pathname, router])

  if (!checked) return null

  const host =
    typeof window !== "undefined"
      ? window.location.hostname.toLowerCase()
      : ""

  const isMedicalSite = host === "care.medpact.in"
  const isAskSite = host === "ask.medpact.in"
  const isBlogSite = host === "blog.medpact.in"

  const isRecruitmentSite =
    host === "www.medpact.in" ||
    host === "medpact.in" ||
    pathname === "/recruitment" ||
    pathname.startsWith("/recruitment/")

  if (
    pathname === "/login" ||
    isContentStudio ||
    isMedicalSite ||
    isAskSite ||
    isBlogSite ||
    isRecruitmentSite
  ) {
    return children
  }

  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <div
        style={{
          flex: 1,
          padding: "30px",
          background: "#f8fafc",
        }}
      >
        {children}
      </div>
    </div>
  )
}
