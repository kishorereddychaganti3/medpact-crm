"use client"

import { useEffect, useState } from "react"

export default function PostersPage() {
  const [posters, setPosters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [downloading, setDownloading] = useState("")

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

  function formatRequirementDate(value) {
    if (!value) return "Date not available"
    const raw = String(value).slice(0, 10)
    const parts = raw.split("-").map(Number)
    if (parts.length === 3 && parts.every(Number.isFinite)) {
      return new Date(parts[0], parts[1] - 1, parts[2]).toLocaleDateString("en-IN", {
        day: "2-digit", month: "short", year: "numeric"
      })
    }
    const date = new Date(value)
    return Number.isNaN(date.getTime()) ? "Date not available" : date.toLocaleDateString("en-IN")
  }

  async function downloadPoster(poster, format) {
    const key = `${poster.id}-${format}`
    setDownloading(key)
    setError("")
    try {
      const response = await fetch(`/api/recruitment-marketing/posters/${poster.id}/image`, {
        credentials: "same-origin",
        cache: "no-store",
      })
      if (!response.ok) throw new Error("Could not load this poster for download.")
      const svgText = await response.text()
      const svgBlob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" })
      const objectUrl = URL.createObjectURL(svgBlob)
      try {
        const image = new Image()
        image.decoding = "async"
        await new Promise((resolve, reject) => {
          image.onload = resolve
          image.onerror = () => reject(new Error("Could not render the poster image."))
          image.src = objectUrl
        })

        // Existing poster artwork is designed at 1080 × 1350 (4:5), ideal for Instagram and Facebook feed posts.
        const canvas = document.createElement("canvas")
        canvas.width = 1080
        canvas.height = 1350
        const context = canvas.getContext("2d")
        if (!context) throw new Error("Your browser could not prepare the image.")
        if (format === "jpg") {
          context.fillStyle = "#ffffff"
          context.fillRect(0, 0, canvas.width, canvas.height)
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height)

        const output = await new Promise((resolve, reject) => {
          canvas.toBlob(
            (blob) => blob ? resolve(blob) : reject(new Error("Image conversion failed. Please try again.")),
            format === "jpg" ? "image/jpeg" : "image/png",
            format === "jpg" ? 0.94 : undefined
          )
        })
        const safeName = [poster.specialty_name || "medical-specialist", poster.city || "india", "medpact-poster"]
          .join("-")
          .toLowerCase()
          .replace(/[^a-z0-9-]+/g, "-")
          .replace(/-+/g, "-")
          .replace(/^-|-$/g, "")
        const downloadUrl = URL.createObjectURL(output)
        const link = document.createElement("a")
        link.href = downloadUrl
        link.download = `${safeName}-1080x1350.${format}`
        document.body.appendChild(link)
        link.click()
        link.remove()
        URL.revokeObjectURL(downloadUrl)
      } finally {
        URL.revokeObjectURL(objectUrl)
      }
    } catch (err) {
      setError(err.message || "Unable to download poster.")
    } finally {
      setDownloading("")
    }
  }

  return <section style={{ color: "#0f172a" }}>
    <div style={{ marginBottom: 20 }}>
      <div style={{ color: "#0e7490", fontWeight: 700, fontSize: 12, letterSpacing: 1.1, textTransform: "uppercase" }}>Automatic creative generation</div>
      <h1 style={{ fontSize: 28, margin: "6px 0" }}>Generated Posters</h1>
      <p style={{ color: "#64748b", margin: 0 }}>Download ready-to-upload PNG or JPG images for Instagram and Facebook.</p>
      <p style={{ color: "#64748b", fontSize: 12, margin: "6px 0 0" }}>Feed format: 1080 × 1350 px · Portrait 4:5</p>
    </div>
    {error && <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 9, padding: 13, marginBottom: 16 }}>{error}</div>}
    {loading && <div style={{ padding: 22, color: "#64748b" }}>Loading generated posters…</div>}
    {!loading && !error && posters.length === 0 && <div style={{ background: "#fff", border: "1px solid #e2e8f0", borderRadius: 12, padding: 24 }}>No posters generated yet. The next eligible requirement saved by any recruiter will automatically create one.</div>}
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 340px))", gap: 18 }}>
      {posters.map((poster) => {
        const imageUrl = `/api/recruitment-marketing/posters/${poster.id}/image`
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
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginBottom: 9, padding: "8px 10px", borderRadius: 7, background: "#eff6ff", border: "1px solid #dbeafe" }}>
              <span style={{ color: "#1d4ed8", fontSize: 11, fontWeight: 700 }}>Requirement added</span>
              <strong style={{ color: "#1e3a8a", fontSize: 12 }}>{formatRequirementDate(poster.requirement_added_at)}</strong>
            </div>
            <div style={{ fontWeight: 750, fontSize: 15 }}>{poster.specialty_name || "Medical Specialist"}</div>
            <div style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>{[poster.city, poster.state].filter(Boolean).join(", ") || "Location not specified"}</div>
            <div style={{ color: "#64748b", fontSize: 12, marginTop: 5 }}>{poster.required_qualification || "Qualification not specified"}</div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8, marginTop: 12 }}>
              <span style={{ color: "#047857", background: "#ecfdf5", borderRadius: 20, padding: "5px 9px", fontSize: 11, fontWeight: 700 }}>Poster ready · {poster.poster_gender}</span>
              <a href={imageUrl} target="_blank" rel="noreferrer" style={{ color: "#075b9c", fontSize: 12, fontWeight: 700 }}>Open poster ↗</a>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginTop: 12 }}>
              <button type="button" onClick={() => downloadPoster(poster, "png")} disabled={Boolean(downloading)} style={{ border: 0, borderRadius: 9, padding: "11px 8px", background: "#075b9c", color: "#fff", fontSize: 13, fontWeight: 750, cursor: downloading ? "wait" : "pointer", opacity: downloading && downloading !== `${poster.id}-png` ? 0.65 : 1 }}>
                {downloading === `${poster.id}-png` ? "Preparing…" : "↓ Download PNG"}
              </button>
              <button type="button" onClick={() => downloadPoster(poster, "jpg")} disabled={Boolean(downloading)} style={{ border: "1px solid #075b9c", borderRadius: 9, padding: "11px 8px", background: "#fff", color: "#075b9c", fontSize: 13, fontWeight: 750, cursor: downloading ? "wait" : "pointer", opacity: downloading && downloading !== `${poster.id}-jpg` ? 0.65 : 1 }}>
                {downloading === `${poster.id}-jpg` ? "Preparing…" : "↓ Download JPG"}
              </button>
            </div>
          </div>
        </article>
      })}
    </div>
  </section>
}
