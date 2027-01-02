"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useEffect, useState } from "react"

export default function Sidebar() {
  const pathname = usePathname()
  const [user, setUser] = useState(null)
  const [userLoaded, setUserLoaded] = useState(false)

  useEffect(() => {
    const storedUser = localStorage.getItem("medpact_user")
    if (storedUser) {
      try { setUser(JSON.parse(storedUser)) } catch { setUser(null) }
    }
    setUserLoaded(true)
  }, [])

  function logout() {
    if (!confirm("Logout from Medpact CRM?")) return
    localStorage.removeItem("medpact_user")
    window.location.href = "/login"
  }

  const menu = [
    { label: "Dashboard", href: "/", icon: "📊" },
    { label: "Doctors", href: "/doctors", icon: "👨‍⚕️" },
    { label: "National Doctor Database", href: "/national-doctors", icon: "🩺" },
    { label: "Hospitals", href: "/hospitals", icon: "🏥" },
    { label: "Requirements", href: "/requirements", icon: "📋" },
    { label: "Pipeline", href: "/shortlists", icon: "🎯" },
    { label: "Placements", href: "/placements", icon: "✅" },
    { label: "Rejected Docs", href: "/rejected-doctors", icon: "👨‍⚕️" },
    { label: "Targets", href: "/monthly-incentives", icon: "✅" },
    { label: "Outreach", href: "/dashboard/hospital-outreach", icon: "🏥" },
    { label: "Follow-ups", href: "/followups", icon: "🔔" },
    ...(["nagireddy", "uday"].includes(String(user?.username || "").trim().toLowerCase())
      ? [{ label: "Recruitment Marketing", href: "/recruitment-marketing", icon: "📣" }]
      : []),
  ]

  const visibleMenu = menu.filter((item) => {
    if (item.href !== "/monthly-incentives") return true
    if (!userLoaded) return false
    return String(user?.username || "").trim().toLowerCase() !== "rani"
  })

  const masters = [
    { label: "Cities", href: "/master/cities" },
    { label: "Specialties", href: "/master/specialities" },
  ]

  const linkStyle = (active) => ({
    padding: "10px 12px", borderRadius: 6,
    background: active ? "#1e293b" : "transparent",
    color: "#e2e8f0", textDecoration: "none",
    display: "flex", alignItems: "center", gap: 10,
  })

  return (
    <div style={{ width: 240, background: "#0f172a", color: "#e2e8f0", height: "100vh", padding: 24, display: "flex", flexDirection: "column", justifyContent: "space-between", flexShrink: 0, boxSizing: "border-box", position: "sticky", top: 0, overflowY: "auto" }}>
      <div>
        <h2 style={{ marginBottom: 10, fontWeight: 600 }}>Medpact CRM</h2>
        {user && <p style={{ fontSize: 12, marginBottom: 20, opacity: 0.7 }}>Logged in: {user.username}</p>}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          {visibleMenu.map(item => {
            const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(item.href + "/")
            return <Link key={item.href} href={item.href} style={linkStyle(active)}><span>{item.icon}</span><span>{item.label}</span></Link>
          })}
        </div>
        <div style={{ marginTop: 30 }}>
          <p style={{ fontSize: 12, opacity: 0.6, marginBottom: 10 }}>MASTER DATA</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {masters.map(item => <Link key={item.href} href={item.href} style={linkStyle(pathname === item.href)}>{item.label}</Link>)}
          </div>
        </div>
      </div>
      <div style={{ paddingTop: 24 }}>
        <button onClick={logout} style={{ width: "100%", padding: 8, background: "#ef4444", color: "#fff", border: 0, borderRadius: 6, cursor: "pointer", marginBottom: 10 }}>Logout</button>
        <div style={{ fontSize: 12, opacity: 0.5, textAlign: "center" }}>Medpact Internal</div>
      </div>
    </div>
  )
}
