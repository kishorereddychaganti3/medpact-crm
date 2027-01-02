"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

const sections = [
  { title: "Overview", description: "Campaign activity, publishing performance and automation health.", href: "/recruitment-marketing", icon: "◫" },
  { title: "Generated Posters", description: "Review recruitment creatives generated from hospital requirements.", href: "/recruitment-marketing/posters", icon: "▧" },
  { title: "Publishing Queue", description: "Monitor pending, scheduled, publishing and failed posts.", href: "/recruitment-marketing/queue", icon: "⇧" },
  { title: "Publishing History", description: "Review published posts, platform links and publishing attempts.", href: "/recruitment-marketing/history", icon: "◷" },
  { title: "Social Accounts", description: "Manage platform connections, authorization and account health.", href: "/recruitment-marketing/accounts", icon: "◎" },
]

function Metric({ label, value, note }) {
  return <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 }}>
    <div style={{ color: "#64748b", fontSize: 13 }}>{label}</div>
    <div style={{ color: "#0f172a", fontSize: 30, fontWeight: 750, marginTop: 8 }}>{value}</div>
    <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 5 }}>{note}</div>
  </div>
}

export default function RecruitmentMarketingPage() {
  const [data, setData] = useState(null)
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    fetch("/api/recruitment-marketing/overview", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok || !result.success) throw new Error(result.error || "Unable to load overview")
        if (active) setData(result)
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  const counts = data?.counts || {}
  const metrics = [
    ["Campaigns created", counts.campaigns ?? "—", "Active and historical campaign records"],
    ["Posters generated", counts.posters ?? "—", "Automatically generated from eligible requirements"],
    ["Published posts", counts.published ?? "—", "Across connected social platforms"],
    ["Needs attention", counts.attention ?? "—", "Failed or partially published campaigns"],
  ]

  return <main style={{ maxWidth: 1180, margin: "0 auto", color: "#0f172a" }}>
    <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
      <div>
        <div style={{ color: "#0e7490", fontWeight: 700, fontSize: 12, letterSpacing: 1.2, textTransform: "uppercase" }}>Medpact Automation</div>
        <h1 style={{ fontSize: 30, margin: "7px 0" }}>Recruitment Marketing</h1>
        <p style={{ color: "#64748b", margin: 0 }}>Requirement-to-publication automation for Medpact social channels.</p>
      </div>
      <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#047857", borderRadius: 999, padding: "8px 13px", fontSize: 12, fontWeight: 700 }}>Private workspace · authorized users</div>
    </div>

    {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 9, padding: 13, marginBottom: 16 }}>{error}</div>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14, marginBottom: 26 }}>
      {metrics.map(([label, value, note]) => <Metric key={label} label={label} value={loading ? "…" : value} note={note} />)}
    </div>

    <h2 style={{ fontSize: 18, margin: "0 0 13px" }}>Workspace</h2>
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
      {sections.map((item) => <Link key={item.href} href={item.href} style={{ display: "block", textDecoration: "none", color: "inherit", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 19 }}>
        <div style={{ color: "#0e7490", fontSize: 24, marginBottom: 12 }}>{item.icon}</div>
        <div style={{ fontWeight: 750, fontSize: 16 }}>{item.title}</div>
        <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.55, margin: "8px 0 0" }}>{item.description}</p>
      </Link>)}
    </div>

    <div style={{ marginTop: 24, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 }}>
      <h2 style={{ margin: "0 0 8px", fontSize: 17 }}>Recent campaigns</h2>
      {!loading && !error && (!data?.recentCampaigns || data.recentCampaigns.length === 0) && <p style={{ color: "#64748b", marginBottom: 0 }}>No campaigns match the current view. Any authorized CRM user can save an eligible Open and Active requirement; its campaign and poster are generated automatically.</p>}
      {data?.recentCampaigns?.length > 0 && <div style={{ overflowX: "auto" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr>{["Hospital", "Specialty", "Location", "Requirement", "Campaign status", "Created"].map((label) => <th key={label} style={{ textAlign: "left", padding: "10px 8px", borderBottom: "1px solid #e2e8f0", color: "#64748b" }}>{label}</th>)}</tr></thead>
          <tbody>{data.recentCampaigns.map((campaign) => <tr key={campaign.id}>
            <td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{campaign.hospital_name || "—"}</td>
            <td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{campaign.specialty_name || "—"}</td>
            <td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{[campaign.city, campaign.state].filter(Boolean).join(", ") || "—"}</td>
            <td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>#{campaign.requirement_id}</td>
            <td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{campaign.campaign_status.replaceAll("_", " ")}</td>
            <td style={{ padding: 9, borderBottom: "1px solid #f1f5f9" }}>{new Date(campaign.created_at).toLocaleDateString("en-IN")}</td>
          </tr>)}</tbody>
        </table>
      </div>}
    </div>

    <div style={{ marginTop: 18, background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 10, padding: 15, color: "#92400e", fontSize: 12, lineHeight: 1.6 }}>
      Posters are generated automatically for eligible requirements. Social publishing remains disabled until Meta and LinkedIn API authorization is complete; no posts are published before those connections are approved.
    </div>
  </main>
}
