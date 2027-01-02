"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { useParams } from "next/navigation"

const statuses = [
  ["not_contacted", "Not contacted"],
  ["contacted", "Contacted"],
  ["interested", "Interested"],
  ["not_interested", "Not interested"],
  ["no_response", "No response"],
  ["follow_up", "Follow-up"]
]

export default function NearbyDoctorsPage() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [radius, setRadius] = useState(50)
  const [saving, setSaving] = useState("")
  const [notes, setNotes] = useState({})
  const [sourceTab, setSourceTab] = useState("crm")
  const [pages, setPages] = useState({})
  const pageSize = 25

  async function load() {
    setLoading(true)
    setError("")
    try {
      const response = await fetch(`/api/requirements/${id}/nearby-doctors?radius=${radius}`, { cache: "no-store" })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.error || "Unable to load candidates")
      setData(result)
    } catch (e) {
      setError(e.message || "Unable to load candidates")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [id, radius])

  async function updateInterest(doctor, status) {
    const key = doctor.source + ":" + doctor.id
    setSaving(key)
    try {
      const response = await fetch(`/api/requirements/${id}/nearby-doctors`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ source: doctor.source, doctorId: doctor.id, status, notes: notes[key] || doctor.interest?.notes || "" })
      })
      const result = await response.json()
      if (!response.ok || !result.success) throw new Error(result.error || "Unable to save status")
      setData(prev => {
        if (!prev) return prev
        const next = { ...prev, groups: { ...prev.groups } }
        for (const groupName of Object.keys(next.groups)) {
          next.groups[groupName] = next.groups[groupName].map(item =>
            item.source === doctor.source && String(item.id) === String(doctor.id)
              ? { ...item, interest: result.interest }
              : item
          )
        }
        return next
      })
    } catch (e) {
      alert(e.message || "Unable to save status")
    } finally {
      setSaving("")
    }
  }

  function CandidateTable({ groupKey, title, description, doctors }) {
    const page = pages[groupKey] || 1
    const pageCount = Math.max(1, Math.ceil(doctors.length / pageSize))
    const visibleDoctors = doctors.slice((page - 1) * pageSize, page * pageSize)
    return (
      <section style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 4 }}>{title} ({doctors.length})</h3>
        <p style={{ color: "#64748b", fontSize: 13, marginTop: 0 }}>{description}</p>
        <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 10, background: "#fff" }}>
          <table width="100%" cellPadding="10" style={{ borderCollapse: "collapse", minWidth: 1050 }}>
            <thead style={{ background: "#f8fafc", textAlign: "left" }}>
              <tr><th>Doctor</th><th>Qualification</th><th>Current workplace</th><th>Distance</th><th>Relocation preference</th><th>Phone</th><th>Availability</th><th>Interest</th></tr>
            </thead>
            <tbody>
              {visibleDoctors.map(doctor => {
                const key = doctor.source + ":" + doctor.id
                const phone = doctor.phones?.[0] || ""
                const waPhone = phone.replace(/\\D/g, "").length === 10 ? "91" + phone.replace(/\\D/g, "") : phone.replace(/\\D/g, "")
                const currentStatus = doctor.interest?.status || "not_contacted"
                return (
                  <tr key={key} style={{ borderTop: "1px solid #e2e8f0", verticalAlign: "top" }}>
                    <td><strong>{doctor.name}</strong><div style={{ color: "#64748b", fontSize: 11 }}>{doctor.specialty} · {doctor.sources.join(" + ")}</div></td>
                    <td>{doctor.qualification || "Not recorded"}</td>
                    <td>{[doctor.current_workplace, doctor.current_city, doctor.current_state].filter(Boolean).join(", ") || "Not recorded"}</td>
                    <td>{doctor.current_distance_km !== null ? `${doctor.current_distance_km} km` : doctor.relocation_distance_km !== null ? `Relocation: ${doctor.relocation_distance_km} km` : doctor.location_note}</td>
                    <td>{doctor.relocation_preference || (doctor.source === "national" ? "Not recorded" : "Not specified")}</td>
                    <td>{phone ? <><a href={`tel:${phone}`}>{phone}</a><div><a href={`https://wa.me/${phone.replace(/\D/g, "")}`}>WhatsApp</a></div></> : "No published professional phone"}</td>
                    <td>{doctor.availability}</td>
                    <td style={{ minWidth: 150 }}>
                      <select value={currentStatus} disabled={saving === key} onChange={e => updateInterest(doctor, e.target.value)} style={{ width: "100%", padding: 7, border: "1px solid #cbd5e1", borderRadius: 6 }}>
                        {statuses.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
                      </select>
                      <textarea value={notes[key] ?? doctor.interest?.notes ?? ""} onChange={e => setNotes(prev => ({ ...prev, [key]: e.target.value }))} placeholder="Call notes..." rows={2} style={{ width: "100%", marginTop: 6, padding: 6, border: "1px solid #cbd5e1", borderRadius: 6 }} />
                      <button onClick={() => updateInterest(doctor, currentStatus)} disabled={saving === key} style={{ marginTop: 5, padding: "5px 9px", border: 0, borderRadius: 5, background: "#e2e8f0", cursor: "pointer" }}>{saving === key ? "Saving..." : "Save notes"}</button>
                    </td>
                  </tr>
                )
              })}
              {!doctors.length && <tr><td colSpan="8" style={{ padding: 20, textAlign: "center", color: "#64748b" }}>No candidates in this group.</td></tr>}
            </tbody>
          </table>
        </div>
        {doctors.length > pageSize && <div style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", gap: 10, padding: "10px 2px", fontSize: 13 }}>
          <span style={{ color: "#64748b" }}>Page {page} of {pageCount} · {doctors.length} records</span>
          <button disabled={page <= 1} onClick={() => setPages(prev => ({ ...prev, [groupKey]: page - 1 }))} style={{ padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: 6 }}>Previous</button>
          <button disabled={page >= pageCount} onClick={() => setPages(prev => ({ ...prev, [groupKey]: page + 1 }))} style={{ padding: "6px 10px", border: "1px solid #cbd5e1", borderRadius: 6 }}>Next</button>
        </div>}
      </section>
    )
  }

  return (
    <main style={{ color: "#0f172a", paddingBottom: 40 }}>
      <Link href={`/requirements/${id}/matches`}>← Back to existing doctor matches</Link>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12, marginTop: 18 }}>
        <div>
          <h2 style={{ marginBottom: 5 }}>Nearby & Interested Doctor Discovery</h2>
          {data?.requirement && <p style={{ color: "#64748b", marginTop: 0 }}>{data.requirement.specialty} · {data.requirement.city}, {data.requirement.state}</p>}
        </div>
        <label>Search radius <select value={radius} onChange={e => setRadius(Number(e.target.value))} style={{ padding: 8, border: "1px solid #cbd5e1", borderRadius: 6 }}><option value={25}>25 km</option><option value={50}>50 km</option><option value={75}>75 km</option><option value={100}>100 km</option></select></label>
      </div>
      <p style={{ fontSize: 13, color: "#64748b" }}>Both CRM and National Doctors databases are searched. Distances are straight-line Haversine calculations from mapped city coordinates, not road distances. Missing coordinates are shown as unknown; no distance is guessed. This search does not change doctor availability or existing shortlists.</p>
      {data?.requirement?.specialty && /laparoscop/i.test(data.requirement.specialty) && (
        <p style={{ fontSize: 13, color: "#075985", background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 8, padding: "10px 12px" }}>
          Laparoscopy matching also includes General Surgery doctors (including MD/MS General Surgery profiles) as potential candidates, since suitably trained general surgeons may perform laparoscopic procedures. Please verify each doctor's actual laparoscopic experience before shortlisting.
        </p>
      )}
      {data?.coordinate_status && <p style={{ fontSize: 13, color: data.coordinate_status.includes("mapped") ? "#166534" : "#b45309" }}>{data.coordinate_status}</p>}
      {loading && <p>Finding matching doctors and resolving known city locations...</p>}
      {error && <p style={{ color: "#b91c1c" }}>{error}</p>}
      {!loading && data && <>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 10, marginTop: 16 }}>
          {[
            ["Within radius", data.groups.nearby.length],
            ["Relocation nearby", data.groups.relocation.length],
            ["Nationwide", data.groups.nationwide.length],
            ["Location unknown", data.groups.locationUnknown.length]
          ].map(([label, count]) => <div key={label} style={{ border: "1px solid #e2e8f0", borderRadius: 9, padding: 14, background: "#fff" }}><div style={{ fontSize: 24, fontWeight: 700 }}>{count}</div><div style={{ color: "#64748b", fontSize: 12 }}>{label}</div></div>)}
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 22, borderBottom: "1px solid #e2e8f0", paddingBottom: 10 }}>
          <button onClick={() => { setSourceTab("crm"); setPages({}) }} style={{ padding: "10px 16px", borderRadius: 8, border: sourceTab === "crm" ? "2px solid #2563eb" : "1px solid #bfdbfe", background: sourceTab === "crm" ? "#2563eb" : "#eff6ff", color: sourceTab === "crm" ? "#fff" : "#1d4ed8", fontWeight: 800, boxShadow: sourceTab === "crm" ? "0 2px 7px rgba(37,99,235,.22)" : "none" }}>🏥 Existing CRM Database ({Object.values(data.groups).flat().filter(d => d.source === "crm").length})</button>
          <button onClick={() => { setSourceTab("national"); setPages({}) }} style={{ padding: "10px 16px", borderRadius: 8, border: sourceTab === "national" ? "2px solid #059669" : "1px solid #a7f3d0", background: sourceTab === "national" ? "#059669" : "#ecfdf5", color: sourceTab === "national" ? "#fff" : "#047857", fontWeight: 800, boxShadow: sourceTab === "national" ? "0 2px 7px rgba(5,150,105,.22)" : "none" }}>🩺 National Doctors Database ({Object.values(data.groups).flat().filter(d => d.source === "national").length})</button>
        </div>
        <CandidateTable groupKey={sourceTab + "-nearby"} title="Currently working within the selected radius" description="Based on current workplace city coordinates." doctors={data.groups.nearby.filter(d => d.source === sourceTab)} />
        <CandidateTable groupKey={sourceTab + "-relocation"} title="Relocation preference within the selected radius" description="Based on the doctor's stated preferred location." doctors={data.groups.relocation.filter(d => d.source === sourceTab)} />
        <CandidateTable groupKey={sourceTab + "-nationwide"} title="Willing to work anywhere in India" description="Nationwide candidates are kept separate even when their current workplace is far away." doctors={data.groups.nationwide.filter(d => d.source === sourceTab)} />
        <CandidateTable groupKey={sourceTab + "-unknown"} title="Other suitable doctors — location needs verification" description="Relevant specialty found, but usable location coordinates or relocation preference are unavailable." doctors={data.groups.locationUnknown.filter(d => d.source === sourceTab)} />
      </>}
    </main>
  )
}
