import Link from "next/link"

const sections = [
  {
    title: "Overview",
    description: "Campaign activity, publishing performance and automation health.",
    href: "/recruitment-marketing",
    icon: "◫",
  },
  {
    title: "Generated Posters",
    description: "Review recruitment creatives generated from hospital requirements.",
    href: "/recruitment-marketing/posters",
    icon: "▧",
  },
  {
    title: "Publishing Queue",
    description: "Monitor pending, scheduled, publishing and failed posts.",
    href: "/recruitment-marketing/queue",
    icon: "⇧",
  },
  {
    title: "Publishing History",
    description: "Review published posts, platform links and publishing attempts.",
    href: "/recruitment-marketing/history",
    icon: "◷",
  },
  {
    title: "Social Accounts",
    description: "Manage platform connections, authorization and account health.",
    href: "/recruitment-marketing/accounts",
    icon: "◎",
  },
]

function Metric({ label, value, note }) {
  return (
    <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 }}>
      <div style={{ color: "#64748b", fontSize: 13 }}>{label}</div>
      <div style={{ color: "#0f172a", fontSize: 30, fontWeight: 750, marginTop: 8 }}>{value}</div>
      <div style={{ color: "#94a3b8", fontSize: 12, marginTop: 5 }}>{note}</div>
    </div>
  )
}

export default function RecruitmentMarketingPage() {
  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", color: "#0f172a" }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div>
          <div style={{ color: "#0e7490", fontWeight: 700, fontSize: 12, letterSpacing: 1.2, textTransform: "uppercase" }}>Medpact Automation</div>
          <h1 style={{ fontSize: 30, margin: "7px 0" }}>Recruitment Marketing</h1>
          <p style={{ color: "#64748b", margin: 0 }}>Requirement-to-publication automation for Medpact social channels.</p>
        </div>
        <div style={{ background: "#ecfdf5", border: "1px solid #a7f3d0", color: "#047857", borderRadius: 999, padding: "8px 13px", fontSize: 12, fontWeight: 700 }}>Private workspace · nagireddy</div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 14, marginBottom: 26 }}>
        <Metric label="Campaigns created" value="—" note="Will populate after activation" />
        <Metric label="Posters generated" value="—" note="Creative generation not enabled" />
        <Metric label="Published posts" value="—" note="Awaiting platform authorization" />
        <Metric label="Needs attention" value="—" note="Publishing queue not activated" />
      </div>

      <h2 style={{ fontSize: 18, margin: "0 0 13px" }}>Workspace</h2>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))", gap: 14 }}>
        {sections.map((item) => (
          <Link key={item.href} href={item.href} style={{ display: "block", textDecoration: "none", color: "inherit", background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 19 }}>
            <div style={{ color: "#0e7490", fontSize: 24, marginBottom: 12 }}>{item.icon}</div>
            <div style={{ fontWeight: 750, fontSize: 16 }}>{item.title}</div>
            <p style={{ color: "#64748b", fontSize: 13, lineHeight: 1.55, margin: "8px 0 0" }}>{item.description}</p>
          </Link>
        ))}
      </div>

      <div style={{ marginTop: 24, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 20 }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 17 }}>Platform readiness</h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))", gap: 12 }}>
          {[
            ["Facebook Page", "Connected in Meta Business Suite", "Linked; API authorization pending"],
            ["Instagram", "@medpact2026 connected to the Facebook Page", "Linked; API authorization pending"],
            ["LinkedIn Page", "Medpact Healthcare Pvt. Ltd.", "Community Management API application submitted"],
          ].map(([name, detail, status]) => (
            <div key={name} style={{ background: "#f8fafc", borderRadius: 9, padding: 14 }}>
              <div style={{ fontWeight: 700, fontSize: 14 }}>{name}</div>
              <div style={{ color: "#475569", fontSize: 12, marginTop: 5 }}>{detail}</div>
              <div style={{ color: "#a16207", fontSize: 12, fontWeight: 650, marginTop: 9 }}>{status}</div>
            </div>
          ))}
        </div>
      </div>
      <p style={{ color: "#94a3b8", fontSize: 12, marginTop: 18 }}>Publishing is not active yet. No social posts will be created or published from this workspace until platform authorization and the publishing workflow are configured.</p>
    </main>
  )
}
