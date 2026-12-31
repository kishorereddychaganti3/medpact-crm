"use client"

import { useEffect, useState } from "react"
import Link from "next/link"

export default function AskManagementPage() {
  const [data, setData] = useState({ doctors: [], hospitals: [], handoffs: [] })
  const [tab, setTab] = useState("doctors")
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  async function load() {
    setLoading(true)
    setError("")
    try {
      const response = await fetch("/api/ask/admin", { cache: "no-store" })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Unable to load Ask management.")
      setData(result)
    } catch (err) {
      setError(err.message || "Unable to load Ask management.")
    } finally { setLoading(false) }
  }
  useEffect(() => { load() }, [])

  async function update(payload, key) {
    setBusy(key)
    setError("")
    setNotice("")
    try {
      const response = await fetch("/api/ask/admin", {
        method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload)
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.error || "Unable to save.")
      setNotice("Updated successfully.")
      await load()
    } catch (err) { setError(err.message || "Unable to save.") }
    finally { setBusy("") }
  }

  const buttonStyle = active => ({ padding: "9px 14px", border: "1px solid #dbe3e8", borderRadius: 8, background: active ? "#0d3440" : "#fff", color: active ? "#fff" : "#344", fontWeight: 700, cursor: "pointer" })
  const toggleStyle = enabled => ({ border: 0, borderRadius: 20, padding: "7px 11px", background: enabled ? "#dcfce7" : "#f1f5f9", color: enabled ? "#166534" : "#64748b", fontWeight: 700, cursor: "pointer", minWidth: 105 })

  return <main style={{ padding: "28px", maxWidth: 1400, margin: "0 auto", color: "#14232b" }}>
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, flexWrap: "wrap" }}>
      <div><Link href="/" style={{ color: "#64748b", fontSize: 12, textDecoration: "none" }}>← Dashboard</Link><h1 style={{ margin: "10px 0 5px", fontSize: 26 }}>Ask Medpact management</h1><p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>Approve provider profiles for patient discovery and manage human-assistance requests.</p></div>
      <button onClick={load} style={buttonStyle(false)}>Refresh</button>
    </div>
    <div style={{ display: "flex", gap: 8, margin: "22px 0", flexWrap: "wrap" }}>
      <button onClick={() => setTab("doctors")} style={buttonStyle(tab === "doctors")}>Doctors ({data.doctors.length})</button>
      <button onClick={() => setTab("hospitals")} style={buttonStyle(tab === "hospitals")}>Hospitals ({data.hospitals.length})</button>
      <button onClick={() => setTab("handoffs")} style={buttonStyle(tab === "handoffs")}>Patient enquiries ({data.handoffs.length})</button>
    </div>
    {error && <div role="alert" style={{ background: "#fef2f2", color: "#991b1b", padding: 12, borderRadius: 8, marginBottom: 14 }}>{error}</div>}
    {notice && <div style={{ background: "#ecfdf5", color: "#166534", padding: 12, borderRadius: 8, marginBottom: 14 }}>{notice}</div>}
    {loading ? <p>Loading…</p> : <div style={{ overflowX: "auto", border: "1px solid #e2e8f0", borderRadius: 10, background: "#fff" }}>
      {tab === "doctors" && <table width="100%" cellPadding="12" style={{ borderCollapse: "collapse", minWidth: 760 }}><thead style={{ background: "#f8fafc", textAlign: "left" }}><tr><th>Doctor</th><th>Specialty</th><th>Location</th><th>Recruitment status</th><th>Patient directory</th></tr></thead><tbody>
        {data.doctors.map(row => <tr key={row.id} style={{ borderTop: "1px solid #edf1f4" }}><td><b>{row.name}</b></td><td>{row.specialty || "—"}</td><td>{[row.city || row.current_location,row.state].filter(Boolean).join(", ") || "Location missing"}</td><td>{row.availability_status || "—"}</td><td><button disabled={busy === `doctor-${row.id}` || !(row.city || row.current_location)} onClick={() => update({ type: "doctor", id: row.id, enabled: !row.ask_public_directory_enabled }, `doctor-${row.id}`)} style={toggleStyle(row.ask_public_directory_enabled)}>{row.ask_public_directory_enabled ? "Public · ON" : "Private · OFF"}</button></td></tr>)}
      </tbody></table>}
      {tab === "hospitals" && <table width="100%" cellPadding="12" style={{ borderCollapse: "collapse", minWidth: 760 }}><thead style={{ background: "#f8fafc", textAlign: "left" }}><tr><th>Hospital</th><th>Type</th><th>Location</th><th>Status</th><th>Patient directory</th></tr></thead><tbody>
        {data.hospitals.map(row => <tr key={row.id} style={{ borderTop: "1px solid #edf1f4" }}><td><b>{row.hospital_name}</b></td><td>{row.hospital_type || "—"}</td><td>{[row.city,row.state].filter(Boolean).join(", ") || "Location missing"}</td><td>{row.status || "—"}</td><td><button disabled={busy === `hospital-${row.id}` || !row.city} onClick={() => update({ type: "hospital", id: row.id, enabled: !row.ask_public_directory_enabled }, `hospital-${row.id}`)} style={toggleStyle(row.ask_public_directory_enabled)}>{row.ask_public_directory_enabled ? "Public · ON" : "Private · OFF"}</button></td></tr>)}
      </tbody></table>}
      {tab === "handoffs" && <table width="100%" cellPadding="12" style={{ borderCollapse: "collapse", minWidth: 950 }}><thead style={{ background: "#f8fafc", textAlign: "left" }}><tr><th>Received</th><th>Patient</th><th>Phone</th><th>Location</th><th>Request</th><th>Notification</th><th>Status</th></tr></thead><tbody>
        {data.handoffs.map(row => <tr key={row.id} style={{ borderTop: "1px solid #edf1f4" }}><td>{new Date(row.created_at).toLocaleString("en-IN")}</td><td>{row.patient_name || "—"}</td><td><a href={`tel:${row.phone}`}>{row.phone}</a><div style={{ color: "#64748b", fontSize: 11 }}>{row.preferred_contact_method}</div></td><td>{row.city}</td><td>{row.specialty || row.provider_type}<div style={{ color: "#64748b", fontSize: 11 }}>{row.request_summary || ""}</div></td><td>{row.notification_status}</td><td><select value={row.status} disabled={busy === row.id} onChange={event => update({ type: "handoff", id: row.id, status: event.target.value }, row.id)} style={{ padding: 7, borderRadius: 7, border: "1px solid #cbd5e1" }}><option value="new">New</option><option value="assigned">Assigned</option><option value="contacted">Contacted</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select></td></tr>)}
      </tbody></table>}
      {((tab === "doctors" && !data.doctors.length) || (tab === "hospitals" && !data.hospitals.length) || (tab === "handoffs" && !data.handoffs.length)) && <p style={{ padding: 25, color: "#64748b" }}>No records found.</p>}
    </div>}
    <p style={{ color: "#64748b", fontSize: 12, lineHeight: 1.6, marginTop: 16 }}>Only profiles explicitly switched ON are eligible for the patient-facing directory. No phone numbers, emails or internal recruitment notes are shown to patients.</p>
  </main>
}
