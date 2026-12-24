 
"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import Link from "next/link"

export default function DoctorsPage() {

  const [doctors, setDoctors] = useState([])
  const [specialties, setSpecialties] = useState([])
  const [sourceCounts, setSourceCounts] = useState({
    Naukri: 0,
    Indeed: 0,
    LinkedIn: 0,
    SMS: 0,
    WhatsApp: 0,
    Email: 0,
    Ref: 0,
    Forms: 0,
    Website: 0,
    "Direct / Blank": 0
  })

  const [search, setSearch] = useState("")
  const [specialty, setSpecialty] = useState("")
  const [city, setCity] = useState("")
  const [availability, setAvailability] = useState("")

  const [page, setPage] = useState(1)
  const pageSize = 20

  const [total, setTotal] = useState(0)
  const [requirementCounts, setRequirementCounts] = useState({})

  useEffect(() => {
    fetchSpecialties()
    fetchSourceCounts()
    fetchRequirementCounts()
  }, [])

  useEffect(() => {
    fetchDoctors()
  }, [search, specialty, city, availability, page])

  function getStateCode(state) {
    if (!state) return ""
    const value = String(state).trim()
    const normalized = value.toLowerCase().replace(/[.]/g, "").replace(/\s+/g, " ")
    const codes = {
      "andhra pradesh": "AP", "arunachal pradesh": "AR", "assam": "AS",
      "bihar": "BR", "chhattisgarh": "CG", "goa": "GA", "gujarat": "GJ",
      "haryana": "HR", "himachal pradesh": "HP", "jharkhand": "JH",
      "karnataka": "KA", "kerala": "KL", "madhya pradesh": "MP",
      "maharashtra": "MH", "manipur": "MN", "meghalaya": "ML",
      "mizoram": "MZ", "nagaland": "NL", "odisha": "OD", "punjab": "PB",
      "rajasthan": "RJ", "sikkim": "SK", "tamil nadu": "TN",
      "telangana": "TS", "tripura": "TR", "uttar pradesh": "UP",
      "uttarakhand": "UK", "west bengal": "WB", "delhi": "DL",
      "jammu and kashmir": "JK", "ladakh": "LA", "puducherry": "PY",
      "chandigarh": "CH", "goa": "GA", "andaman and nicobar islands": "AN"
    }
    if (/^[A-Z]{2}$/i.test(value)) return value.toUpperCase()
    return codes[normalized] || value
  }

  function formatDate(date) {
    if (!date) return ""
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const year = d.getFullYear()
    return `${day}/${month}/${year}`
  }

  async function fetchSpecialties() {
    const { data, error } = await supabase
      .from("specialties")
      .select("*")
      .order("name")

    if (error) {
      console.error("Error loading specialties:", error)
      return
    }
    setSpecialties(data || [])
  }

  async function fetchSourceCounts() {
    const counts = {
      Naukri: 0,
      Indeed: 0,
      LinkedIn: 0,
      SMS: 0,
      WhatsApp: 0,
      Email: 0,
      Ref: 0,
      Forms: 0,
      Website: 0,
      "Direct / Blank": 0
    }

    // Read source values in batches so the totals are not limited to the
    // 20 doctors shown on the current page (or Supabase's default row limit).
    const batchSize = 1000
    let from = 0

    while (true) {
      const { data, error } = await supabase
        .from("doctors")
        .select("source")
        .range(from, from + batchSize - 1)

      if (error) {
        console.error("Error loading doctor source counts:", error)
        return
      }

      const rows = data || []
      rows.forEach((doctor) => {
        const source = getSourceDisplay(doctor.source)
        if (!source) {
          counts["Direct / Blank"] += 1
        } else if (Object.prototype.hasOwnProperty.call(counts, source.label)) {
          counts[source.label] += 1
        }
      })

      if (rows.length < batchSize) break
      from += batchSize
    }

    setSourceCounts(counts)
  }

  async function fetchRequirementCounts() {
    const { data, error } = await supabase
      .from("requirements")
      .select("specialty_id")
      .eq("is_active", true)
      .eq("status", "open")
    if (error) {
      console.error("Error loading specialty requirement counts:", error)
      return
    }
    const counts = {}
    ;(data || []).forEach(row => {
      if (row.specialty_id) counts[row.specialty_id] = (counts[row.specialty_id] || 0) + 1
    })
    setRequirementCounts(counts)
  }

  async function fetchDoctors() {
    let query = supabase
      .from("doctors")
      .select(`
        id,
        name,
        experience_years,
        phone,
        availability_status,
        specialty_id,
        preferred_location,
        city,
        state,
        current_location,
        created_at,
        source,
        specialties(name)
      `, { count: "exact" })
      .order("created_at", { ascending: false })
      .range((page - 1) * pageSize, (page * pageSize) - 1)

    if (search) {
      query = query.or(`name.ilike.%${search}%,phone.ilike.%${search}%`)
    }
    if (specialty) query = query.eq("specialty_id", specialty)
    if (city) query = query.ilike("preferred_location", `%${city}%`)
    if (availability) query = query.eq("availability_status", availability)

    const { data, count, error } = await query
    if (error) {
      console.error("Error loading doctors:", error)
      return
    }
    setDoctors(data || [])
    setTotal(count || 0)
  }

  function getSourceDisplay(source) {
    if (!source || !String(source).trim()) return null

    const original = String(source).trim()
    const value = original.toLowerCase().replace(/[\\s_.-]+/g, "")

    if (value === "direct") return null

    if (["forms", "form", "googleform", "googleforms", "google"].includes(value)) {
      return { label: "Forms", title: original, color: "#15803d", background: "#dcfce7" }
    }
    if (["website", "medpactwebsite", "medpact"].includes(value)) {
      return { label: "Website", title: original, color: "#1d4ed8", background: "#dbeafe" }
    }
    if (["naukri", "naukrire sdex".replace(/\\s/g, ""), "naukriclassified", "naukriresdex"].includes(value)) {
      return { label: "Naukri", title: original, color: "#7c3aed", background: "#ede9fe" }
    }
    if (["indeed", "indeedcom"].includes(value)) {
      return { label: "Indeed", title: original, color: "#0369a1", background: "#e0f2fe" }
    }
    if (value === "linkedin") {
      return { label: "LinkedIn", title: original, color: "#075985", background: "#e0f2fe" }
    }
    if (["sms", "bulksms"].includes(value)) {
      return { label: "SMS", title: original, color: "#b45309", background: "#fef3c7" }
    }
    if (["whatsapp", "bulkwhatsapp", "webwhatsapp"].includes(value)) {
      return { label: "WhatsApp", title: original, color: "#15803d", background: "#dcfce7" }
    }
    if (["email", "medpactemail"].includes(value)) {
      return { label: "Email", title: original, color: "#475569", background: "#f1f5f9" }
    }
    if (["ref", "referral"].includes(value)) {
      return { label: "Ref", title: original, color: "#9a3412", background: "#ffedd5" }
    }

    return {
      label: original.substring(0, 3),
      title: original,
      color: "#475569",
      background: "#f1f5f9"
    }
  }

  const totalPages = Math.ceil(total / pageSize)

  const sourceStyles = [
    { label: "Naukri", color: "#7c3aed", background: "#ede9fe" },
    { label: "Indeed", color: "#0369a1", background: "#e0f2fe" },
    { label: "LinkedIn", color: "#075985", background: "#e0f2fe" },
    { label: "SMS", color: "#b45309", background: "#fef3c7" },
    { label: "WhatsApp", color: "#15803d", background: "#dcfce7" },
    { label: "Email", color: "#475569", background: "#f1f5f9" },
    { label: "Ref", color: "#9a3412", background: "#ffedd5" },
    { label: "Forms", color: "#15803d", background: "#dcfce7" },
    { label: "Website", color: "#1d4ed8", background: "#dbeafe" },
    { label: "Direct / Blank", color: "#64748b", background: "#e2e8f0" }
  ]

  return (
    <div style={{ padding: "30px", color: "#0f172a" }}>
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "25px",
        flexWrap: "wrap",
        gap: "12px"
      }}>
        <h2>Doctors</h2>
        <Link href="/doctors/add">
          <button style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}>
            + Add Doctor
          </button>
        </Link>
      </div>

      {/* SOURCE LEGEND */}
      <div style={{
        display: "flex",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "15px",
        padding: "12px 15px",
        background: "#f8fafc",
        border: "1px solid #e2e8f0",
        borderRadius: "8px",
        marginBottom: "20px",
        fontSize: "12px"
      }}>
        <strong>Registration Source:</strong>
        {sourceStyles.slice(0, 9).map(item => (
          <span key={item.label} style={{ display: "inline-flex", alignItems: "center", gap: "4px" }}>
            <span style={{
              fontWeight: "800",
              color: item.color,
              background: item.background,
              padding: "3px 6px",
              borderRadius: "4px"
            }}>
              {item.label}
            </span>
            <strong style={{ color: "#0f172a", fontSize: "13px" }}>
              {sourceCounts[item.label].toLocaleString("en-IN")}
            </strong>
          </span>
        ))}
        <span style={{ color: "#64748b", display: "inline-flex", alignItems: "center", gap: "5px" }}>
          Direct / Blank = No marker
          <strong style={{ color: "#0f172a", fontSize: "13px" }}>
            {sourceCounts["Direct / Blank"].toLocaleString("en-IN")}
          </strong>
        </span>
      </div>

      {/* FILTERS */}
      <div style={{
        display: "flex",
        gap: "10px",
        marginBottom: "20px",
        flexWrap: "wrap"
      }}>
        <input
          placeholder="Search name or phone"
          value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(1) }}
          style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "6px" }}
        />
        <select
          value={specialty}
          onChange={(e) => { setSpecialty(e.target.value); setPage(1) }}
          style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "6px" }}
        >
          <option value="">All Specialties</option>
          {specialties.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
        <input
          placeholder="Relocation City"
          value={city}
          onChange={(e) => { setCity(e.target.value); setPage(1) }}
          style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "6px" }}
        />
        <select
          value={availability}
          onChange={(e) => { setAvailability(e.target.value); setPage(1) }}
          style={{ padding: "8px", border: "1px solid #ddd", borderRadius: "6px" }}
        >
          <option value="">Availability</option>
          <option value="available">Available</option>
          <option value="not_available">Not Available</option>
          <option value="in_process">In Process</option>
        </select>
      </div>

      {/* TABLE */}
      <div style={{ border: "1px solid #eee", borderRadius: "8px", overflowX: "auto" }}>
        <table width="100%" cellPadding="12">
          <thead style={{ background: "#f8fafc", textAlign: "left" }}>
            <tr>
              <th>Date</th>
              <th>Name</th>
              <th>Specialty</th>
              <th>Experience</th>
              <th>Relocation City</th>
              <th>Availability</th>
              <th>Open Hospital Requirements</th>
              <th>Phone</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {doctors.map(d => {
              const source = getSourceDisplay(d.source)
              return (
                <tr key={d.id} style={{ borderTop: "1px solid #eee" }}>
                  <td>{formatDate(d.created_at)}</td>
                  <td>
                    <span style={{ fontWeight: "600" }}>{d.name}</span>
                    {source && (
                      <sup
                        title={`Source: ${source.title}`}
                        style={{
                          display: "inline",
                          marginLeft: "4px",
                          fontSize: "10px",
                          lineHeight: 1,
                          fontWeight: "800",
                          color: source.color,
                          background: source.background,
                          padding: "2px 4px",
                          borderRadius: "3px",
                          verticalAlign: "super",
                          whiteSpace: "nowrap",
                          cursor: "help"
                        }}
                      >
                        {source.label}
                      </sup>
                    )}
                  </td>
                  <td>{d.specialties?.name}</td>
                  <td>{d.experience_years} yrs</td>
                  <td>
                    <div style={{ fontWeight: 600 }}>{d.preferred_location || d.city || d.current_location || "—"}</div>
                    {d.state && <span style={{ display: "inline-block", marginTop: 3, padding: "2px 5px", borderRadius: 4, background: "#e0f2fe", color: "#075985", fontSize: 10, fontWeight: 800 }}>{getStateCode(d.state)}</span>}
                  </td>
                  <td>
                    <span style={{
                      padding: "4px 10px",
                      borderRadius: "20px",
                      background: "#e0f2fe",
                      fontSize: "12px"
                    }}>
                      {d.availability_status}
                    </span>
                  </td>
                  <td>
                    <span style={{ display: "inline-block", minWidth: 24, textAlign: "center", padding: "3px 7px", borderRadius: 12, background: requirementCounts[d.specialty_id] ? "#dcfce7" : "#f1f5f9", color: requirementCounts[d.specialty_id] ? "#166534" : "#64748b", fontWeight: 800, fontSize: 12 }}>{requirementCounts[d.specialty_id] || 0}</span>
                    {requirementCounts[d.specialty_id] > 0 && <div><Link href={"/doctors/" + d.id} style={{ fontSize: 11, color: "#2563eb", fontWeight: 700 }}>View hospitals</Link></div>}
                  </td>
                  <td>{d.phone}</td>
                  <td>
                    <a
                      href={`https://wa.me/91${d.phone}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ marginRight: "10px" }}
                      title="WhatsApp"
                    >💬</a>
                    <Link href={`/doctors/${d.id}`} title="View Doctor">👁</Link>
                  </td>
                </tr>
              )
            })}
            {doctors.length === 0 && (
              <tr>
                <td colSpan="9" style={{
                  textAlign: "center",
                  padding: "30px",
                  color: "#64748b"
                }}>
                  No doctors found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div style={{
        marginTop: "20px",
        display: "flex",
        gap: "6px",
        flexWrap: "wrap"
      }}>
        {Array.from({ length: totalPages }).map((_, i) => {
          const p = i + 1
          return (
            <button
              key={p}
              onClick={() => setPage(p)}
              style={{
                padding: "6px 10px",
                border: "1px solid #ddd",
                borderRadius: "6px",
                background: page === p ? "#2563eb" : "#fff",
                color: page === p ? "#fff" : "#000",
                cursor: "pointer"
              }}
            >
              {p}
            </button>
          )
        })}
      </div>
    </div>
  )
}
