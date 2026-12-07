import Link from "next/link"
import TrackedWhatsAppLink from "./TrackedWhatsAppLink"

function formatDate(date) {
  if (!date) return ""
  const parsed = new Date(date)
  if (Number.isNaN(parsed.getTime())) return ""
  return parsed.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

function getWhatsAppEnquiryLink(vacancy) {
  const location =
    [vacancy.city, vacancy.state].filter(Boolean).join(", ") ||
    "Location to be confirmed"

  const message = [
    "Hello Medpact,",
    "",
    "I would like to enquire about this vacancy listed on your website:",
    `Position: ${vacancy.title || "Not specified"}`,
    `Location: ${location}`,
    "",
    "Please share the hospital name, salary/package, duty timings and other relevant details.",
    "",
    "Thank you.",
  ].join("\n")

  return `https://wa.me/919542667667?text=${encodeURIComponent(message)}`
}

export default function ServerVacanciesSection({ vacancies = [], error = "" }) {
  return (
    <section style={{ padding: "70px 0" }}>
      <div style={{ width: "min(1160px, calc(100% - 40px))", margin: "0 auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "end", gap: 20, flexWrap: "wrap", marginBottom: 28 }}>
          <div>
            <p style={{ color: "#087e8b", fontWeight: 800, fontSize: 12, letterSpacing: 2 }}>FRESH OPPORTUNITIES</p>
            <h2 style={{ fontSize: 34, margin: "10px 0" }}>Hot Vacancies</h2>
            <p style={{ color: "#718096", lineHeight: 1.7 }}>Explore the latest openings across medical specialties.</p>
          </div>
          <Link href="/vacancies" style={{ color: "#087e8b", textDecoration: "none", fontWeight: 800 }}>Explore all vacancies →</Link>
        </div>

        {error ? (
          <div style={{ padding: 24, border: "1px solid #f0c8c8", borderRadius: 14, color: "#9b2c2c" }}>
            Vacancies could not be loaded right now. Please try again shortly.
          </div>
        ) : vacancies.length === 0 ? (
          <div style={{ padding: 30, background: "#f8fafc", borderRadius: 16, textAlign: "center" }}>
            No vacancies are currently available.
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 300px), 1fr))", gap: 18 }}>
            {vacancies.map((vacancy) => (
              <article key={vacancy.id} style={{ padding: 24, border: "1px solid #e4ebf2", borderRadius: 16, background: "#fff", boxShadow: "0 5px 20px rgba(16,35,63,0.035)" }}>
                <div style={{ display: "inline-block", padding: "6px 10px", borderRadius: 20, background: "#e6f7f4", color: "#087e8b", fontSize: 11, fontWeight: 800, marginBottom: 15 }}>OPENING</div>
                <h3 style={{ fontSize: 21, margin: "0 0 10px" }}>{vacancy.title}</h3>
                <p style={{ color: "#5d6c80", margin: "0 0 17px", lineHeight: 1.6 }}>
                  <span aria-hidden="true">📍 </span>
                  {[vacancy.city, vacancy.state].filter(Boolean).join(", ") || "Location to be confirmed"}
                </p>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap", fontSize: 13, color: "#52647a", marginBottom: 20 }}>
                  {vacancy.positions != null && vacancy.positions > 0 && (
                    <span>{vacancy.positions} position{vacancy.positions === 1 ? "" : "s"}</span>
                  )}
                  {vacancy.experienceRequired != null && vacancy.experienceRequired >= 0 && (
                    <span>· {vacancy.experienceRequired} years experience</span>
                  )}
                </div>
                <div style={{ paddingTop: 15, borderTop: "1px solid #edf1f5", color: "#7b8999", fontSize: 12 }}>
                  Listed {formatDate(vacancy.date)}
                  <div style={{ marginTop: 18 }}>
                    <TrackedWhatsAppLink
                      href={getWhatsAppEnquiryLink(vacancy)}
                      specialty={vacancy.title}
                      city={vacancy.city}
                    />
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
        <div style={{ textAlign: "center", marginTop: 35 }}>
          <Link href="/vacancies" style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", padding: "13px 21px", borderRadius: 9, background: "#087e8b", color: "#fff", textDecoration: "none", fontWeight: 700 }}>
            View All Vacancies →
          </Link>
        </div>
      </div>
    </section>
  )
}
