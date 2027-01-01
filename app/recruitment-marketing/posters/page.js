"use client"

import { useEffect, useState } from "react"

export default function PostersPage() {
  const [posters, setPosters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let active = true
    fetch("/api/recruitment-marketing/posters", { credentials: "same-origin", cache: "no-store" })
      .then(async (response) => {
        const result = await response.json()
        if (!response.ok || !result.success) throw new Error(result.error || "Unable to load posters")
        if (active) setPosters(result.posters || [])
      })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [])

  return <section style={{ color: "#0f172a" }}>
    <div style={{ marginBottom: 20 }}>
      <div style={{ color: "#0e7490", fontWeight: 700, fontSize: 12, letterSpacing: 1.1, textTransform: "uppercase" }}>Automatic creative generation</div>
      <h1 style={{ fontSize: 28, margin: "6px 0" }}>Generated Posters</h1>
      <p style={{ color: "#64748b", margin: 0 }}>Preview and download your posters for WhatsApp, Facebook, Instagram and LinkedIn.</p>
    </div>
    {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 9, padding: 13 }}>{error}</div>}
    {loading && <div style={{ padding: 22, color: "#64748b" }}>Loading generated posters…</div>}
    {!loading && !error && posters.length === 0 && <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24 }}>No posters generated yet. The next eligible requirement saved by any recruiter will automatically create one.</div>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 340px))", gap: 18 }}>
      {posters.map((poster) => {
        const imageUrl = `/api/recruitment-marketing/posters/${poster.id}/image`
        const downloadUrl = `${imageUrl}?download=1`
        return <article key={poster.id} style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 12, overflow: "hidden" }}>
          <div style={{ background: "#eaf5fb", borderRadius: 8, overflow: "hidden", aspectRatio: "4 / 5" }}>
            <iframe
              src={imageUrl}
              title={`Medpact recruitment poster for ${poster.specialty_name || "medical specialist"} in ${poster.city || poster.state || "India"}`}
              loading="lazy"
              scrolling="no"
              style={{ width: "100%", height: "100%", border: 0, display: "block", background: "#eaf5fb", overflow: "hidden" }}
            />
          </div>
          <div style={{ padding: "12px 3px 2px" }}>
            <div style={{ fontWeight: 750, fontSize: 15 }}>{poster.specialty_name || "Medical Specialist"}</div>
            <div style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>{[poster.city, poster.state].filter(Boolean).join(", ") || "Location not specified"}</div>
            <div style={{ color: "#64748b", fontSize: 12, marginTop: 5 }}>{poster.required_qualification || "Qualification not specified"}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 12 }}>
              <span style={{ color: "#047857", background: "#ecfdf5", borderRadius: 20, padding: "5px 9px", fontSize: 11, fontWeight: 700 }}>Poster ready · {poster.poster_gender}</span>
              <a href={imageUrl} target="_blank" rel="noreferrer" style={{ color: "#075b9c", fontSize: 12, fontWeight: 700 }}>Open poster ↗</a>
            </div>
            <a
              href={downloadUrl}
              style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, width: "100%", boxSizing: "border-box", marginTop: 12, padding: "11px 14px", borderRadius: 9, background: "#075b9c", color: "#fff", textDecoration: "none", fontSize: 13, fontWeight: 750 }}
            >
              ↓ Download poster
            </a>
          </div>
        </article>
      })}
    </div>
  </section>
}
