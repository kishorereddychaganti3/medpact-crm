
"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../lib/supabase"
import Link from "next/link"

export default function RequirementsPage() {

  const [currentUser, setCurrentUser] = useState("")
  const [requirements, setRequirements] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [updating, setUpdating] = useState([])

  const [search, setSearch] = useState("")
  const [page, setPage] = useState(1)
  const pageSize = 20

  useEffect(() => {

    const userStr = localStorage.getItem("medpact_user")

    if (userStr) {
      try {
        const userObj = JSON.parse(userStr)
        setCurrentUser(userObj.username?.trim().toLowerCase())
      } catch {
        setCurrentUser("")
      }
    }

  }, [])

  useEffect(() => {
    loadRequirements()
  }, [])

  function formatDate(date) {

    if (!date) return ""

    const d = new Date(date)

    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const year = d.getFullYear()

    return `${day}/${month}/${year}`
  }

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
      "mizoram": "MZ", "nagaland": "NL", "odisha": "OD",
      "punjab": "PB", "rajasthan": "RJ", "sikkim": "SK",
      "tamil nadu": "TN", "telangana": "TS", "tripura": "TR",
      "uttar pradesh": "UP", "uttarakhand": "UK", "west bengal": "WB",
      "andaman and nicobar islands": "AN", "chandigarh": "CH",
      "dadra and nagar haveli and daman and diu": "DH", "delhi": "DL",
      "jammu and kashmir": "JK", "ladakh": "LA", "lakshadweep": "LD",
      "puducherry": "PY"
    }
    if (/^[A-Z]{2}$/i.test(value)) return value.toUpperCase()
    return codes[normalized] || value
  }

  /* LOAD REQUIREMENTS */

  async function loadRequirements() {

    const { data, error } = await supabase
      .from("requirements")
      .select(`
        id,
        entry_date,
        positions,
        required_qualification,
        specialty_id,
        hospital_id,
        city,
        state,
        source,
        is_active,
        hospitals(
          hospital_name,
          city,
          state,
          cities(name)
        ),
        specialties(name)
      `)
      .order("entry_date", { ascending: false })

    if (error) {
      console.error("Requirements loading error:", error)
      alert("Unable to load requirements: " + error.message)
      return
    }

    // Resolve state from the canonical city directory when requirement/hospital state is blank.
    const { data: cityDirectory, error: cityDirectoryError } = await supabase
      .from("cities")
      .select("name, states(name)")
    if (cityDirectoryError) console.error("City/state directory lookup error:", cityDirectoryError)

    const stateByCity = {}
    ;(cityDirectory || []).forEach(item => {
      if (item.name && item.states?.name) {
        stateByCity[String(item.name).trim().toLowerCase()] = item.states.name
      }
    })

    /* MATCH COUNT */

    const { data: doctorCounts, error: doctorError } = await supabase
      .from("doctors")
      .select("specialty_id")

    if (doctorError) {
      console.error("Doctor count error:", doctorError)
    }

    const countMap = {}

    doctorCounts?.forEach(d => {
      countMap[d.specialty_id] =
        (countMap[d.specialty_id] || 0) + 1
    })

    const finalData = (data || []).map(r => {
      const cityName = r.city || r.hospitals?.city || r.hospitals?.cities?.name || ""
      const resolvedState = r.state || r.hospitals?.state || stateByCity[String(cityName).trim().toLowerCase()] || ""
      return {
        ...r,
        state: resolvedState,
        match_count: countMap[r.specialty_id] || 0
      }
    })

    setRequirements(finalData)

  }

  function getRequirementAgeCounts(rows) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const counts = { last10: 0, days11to15: 0, days16to30: 0, days31to60: 0, over60: 0, undated: 0 }

    ;(rows || []).forEach(row => {
      if (!row.entry_date) {
        counts.undated += 1
        return
      }
      const raw = String(row.entry_date).slice(0, 10)
      const parts = raw.split("-").map(Number)
      const date = parts.length === 3
        ? new Date(parts[0], parts[1] - 1, parts[2])
        : new Date(row.entry_date)
      if (Number.isNaN(date.getTime())) {
        counts.undated += 1
        return
      }
      date.setHours(0, 0, 0, 0)
      const ageDays = Math.max(0, Math.floor((today - date) / 86400000))
      if (ageDays <= 10) counts.last10 += 1
      else if (ageDays <= 15) counts.days11to15 += 1
      else if (ageDays <= 30) counts.days16to30 += 1
      else if (ageDays <= 60) counts.days31to60 += 1
      else counts.over60 += 1
    })
    return counts
  }

  const ageCounts = getRequirementAgeCounts(requirements)

  /* GROUP REQUIREMENTS BY HOSPITAL */

  const grouped = {}

  requirements.forEach(r => {

    const hospital = r.hospitals?.hospital_name || "Unknown"

    if (!grouped[hospital]) {
      grouped[hospital] = []
    }

    grouped[hospital].push(r)

  })

  /* FILTER */

  const filteredHospitals = Object.keys(grouped).filter(hospital => {

    const reqs = grouped[hospital]

    const hospitalMatch =
      hospital.toLowerCase().includes(search.toLowerCase())

    const anyReqMatch = reqs.some(r =>
      (r.specialties?.name || "").toLowerCase().includes(search.toLowerCase()) ||
      (r.city || "").toLowerCase().includes(search.toLowerCase())
    )

    return hospitalMatch || anyReqMatch

  })

  /* PAGINATION */

  const totalPages = Math.ceil(filteredHospitals.length / pageSize)

  const paginatedHospitals = filteredHospitals.slice(
    (page - 1) * pageSize,
    page * pageSize
  )

  /* TOGGLE INDIVIDUAL REQUIREMENT */

  async function toggleRequirement(id, currentStatus) {

    const newStatus = !currentStatus

    setUpdating(prev => [...prev, id])

    const { error } = await supabase
      .from("requirements")
      .update({ is_active: newStatus })
      .eq("id", id)

    if (error) {
      console.error("Requirement status update error:", error)
      alert("Unable to update requirement: " + error.message)
      setUpdating(prev => prev.filter(x => x !== id))
      return
    }

    setRequirements(prev =>
      prev.map(r =>
        r.id === id
          ? { ...r, is_active: newStatus }
          : r
      )
    )

    setUpdating(prev => prev.filter(x => x !== id))

  }

  /* TOGGLE ALL REQUIREMENTS FOR A HOSPITAL */

  async function toggleHospitalRequirements(reqs) {

    const allActive = reqs.every(r => r.is_active !== false)
    const newStatus = !allActive

    const ids = reqs.map(r => r.id)

    if (!confirm(
      newStatus
        ? "Turn ON all requirements for this hospital?"
        : "Turn OFF all requirements for this hospital?"
    )) return

    setUpdating(prev => [...new Set([...prev, ...ids])])

    const { error } = await supabase
      .from("requirements")
      .update({ is_active: newStatus })
      .in("id", ids)

    if (error) {
      console.error("Hospital requirements update error:", error)
      alert("Unable to update requirements: " + error.message)
      setUpdating(prev => prev.filter(x => !ids.includes(x)))
      return
    }

    setRequirements(prev =>
      prev.map(r =>
        ids.includes(r.id)
          ? { ...r, is_active: newStatus }
          : r
      )
    )

    setUpdating(prev => prev.filter(x => !ids.includes(x)))

  }

  /* STATUS BUTTON */

  function StatusButton({ active, busy, onClick }) {

    return (
      <button
        onClick={onClick}
        disabled={busy}
        style={{
          padding: "5px 13px",
          border: "none",
          borderRadius: "20px",
          cursor: busy ? "wait" : "pointer",
          fontSize: "12px",
          fontWeight: "700",
          minWidth: "65px",
          background: active ? "#dcfce7" : "#e5e7eb",
          color: active ? "#166534" : "#475569",
          opacity: busy ? 0.6 : 1
        }}
      >
        {busy ? "..." : active ? "ON" : "OFF"}
      </button>
    )

  }

  return (

    <div style={{ color: "#0f172a" }}>

      {/* HEADER */}

      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: "12px",
        flexWrap: "wrap",
        marginBottom: "20px"
      }}>

        <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", flex: "1 1 auto", minWidth: 0 }}>
          <h2 style={{ margin: 0, whiteSpace: "nowrap" }}>Hospital Requirements</h2>
          <div style={{
            display: "flex",
            alignItems: "stretch",
            flexWrap: "wrap",
            gap: 5,
            padding: "5px 7px",
            border: "1px solid #dbeafe",
            borderRadius: 7,
            background: "linear-gradient(135deg,#eff6ff,#f0fdfa)"
          }}>
            {[
              { label: "0–10 days", value: ageCounts.last10, color: "#1d4ed8", bg: "#dbeafe" },
              { label: "11–15 days", value: ageCounts.days11to15, color: "#047857", bg: "#d1fae5" },
              { label: "16–30 days", value: ageCounts.days16to30, color: "#b45309", bg: "#fef3c7" },
              { label: "31–60 days", value: ageCounts.days31to60, color: "#7c3aed", bg: "#ede9fe" },
              { label: "> 2 months", value: ageCounts.over60, color: "#b91c1c", bg: "#fee2e2" }
            ].map(item => (
              <div key={item.label} style={{
                display: "flex",
                alignItems: "center",
                gap: 4,
                padding: "4px 6px",
                borderRadius: 5,
                background: item.bg,
                color: item.color,
                whiteSpace: "nowrap",
                fontSize: 10,
                lineHeight: 1.25
              }}>
                <span style={{ fontWeight: 600 }}>{item.label}</span>
                <strong style={{ fontSize: 11 }}>{item.value}</strong>
              </div>
            ))}
          </div>
        </div>

        <Link href="/requirements/add">
          <button style={{
            padding: "8px 16px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer"
          }}>
            + Add Requirement
          </button>
        </Link>

      </div>

      {/* SEARCH */}

      <input
        placeholder="Search hospital, city or specialty..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value)
          setPage(1)
          setExpanded(null)
        }}
        style={{
          marginBottom: "20px",
          padding: "8px",
          width: "300px",
          maxWidth: "100%",
          border: "1px solid #ddd",
          borderRadius: "6px"
        }}
      />

      {/* MAIN TABLE */}

      <div style={{
        border: "1px solid #e5e7eb",
        borderRadius: "10px",
        overflowX: "auto"
      }}>

        <table
          width="100%"
          cellPadding="12"
          style={{
            borderCollapse: "collapse",
            minWidth: "850px"
          }}
        >

          <thead style={{
            background: "#f1f5f9",
            textAlign: "left"
          }}>

            <tr>
              <th>Date</th>
              <th>Hospital</th>
              <th>City</th>
              <th>Requirements</th>
              <th>Active</th>
              <th>Expand</th>
              <th>Toggle All</th>
            </tr>

          </thead>

          <tbody>

            {paginatedHospitals.map(hospital => {

              const reqs = grouped[hospital]
              const latestDate = reqs[0]?.entry_date

              const activeCount = reqs.filter(
                r => r.is_active !== false
              ).length

              const allActive = activeCount === reqs.length

              const hasGoogleFormRequirement =
                reqs.some(r => r.source === "google_form")

              const isExpanded = expanded === hospital

              const groupUpdating = reqs.some(
                r => updating.includes(r.id)
              )

              return (

                <>

                  <tr
                    key={hospital}
                    style={{
                      cursor: "pointer",
                      background: isExpanded ? "#f8fafc" : "#fff"
                    }}
                    onClick={() =>
                      setExpanded(isExpanded ? null : hospital)
                    }
                  >

                    <td>{formatDate(latestDate)}</td>

                    <td style={{ fontWeight: "600" }}>

                      {hospital}

                      {hasGoogleFormRequirement && (
                        <span
                          title="Submitted through Google Form"
                          style={{
                            display: "inline-block",
                            marginLeft: "6px",
                            fontSize: "9px",
                            fontWeight: "700",
                            color: "#2563eb",
                            background: "#dbeafe",
                            padding: "2px 4px",
                            borderRadius: "3px",
                            verticalAlign: "super",
                            lineHeight: "1"
                          }}
                        >
                          FORM
                        </span>
                      )}

                    </td>

                    <td>
                      {[
                        reqs[0].city || reqs[0].hospitals?.city || reqs[0].hospitals?.cities?.name,
                        getStateCode(reqs[0].state || reqs[0].hospitals?.state)
                      ].filter(Boolean).join(", ") || "-"}
                    </td>

                    <td>{reqs.length}</td>

                    <td>
                      <span style={{
                        color: activeCount > 0 ? "#166534" : "#64748b",
                        fontWeight: "700"
                      }}>
                        {activeCount}/{reqs.length}
                      </span>
                    </td>

                    <td>
                      {isExpanded ? "▲" : "▼"}
                    </td>

                    {/* GROUP TOGGLE */}

                    <td
                      onClick={e => e.stopPropagation()}
                    >

                      <button
                        disabled={groupUpdating}
                        onClick={() => toggleHospitalRequirements(reqs)}
                        style={{
                          padding: "6px 10px",
                          border: "1px solid #d1d5db",
                          borderRadius: "6px",
                          background: "#fff",
                          color: allActive ? "#b91c1c" : "#15803d",
                          fontWeight: "600",
                          cursor: groupUpdating ? "wait" : "pointer",
                          fontSize: "11px"
                        }}
                      >
                        {groupUpdating
                          ? "Updating..."
                          : allActive
                            ? "Turn All OFF"
                            : "Turn All ON"}
                      </button>

                    </td>

                  </tr>

                  {/* EXPANDED REQUIREMENTS */}

                  {isExpanded && (

                    <tr>
                      <td colSpan="7">

                        <table
                          width="100%"
                          cellPadding="10"
                          style={{
                            borderCollapse: "collapse",
                            background: "#fff"
                          }}
                        >

                          <thead style={{
                            textAlign: "left",
                            background: "#f8fafc"
                          }}>

                            <tr>

                              <th style={{
                                paddingLeft: "40px"
                              }}>
                                Specialty
                              </th>

                              <th>Date</th>

                              <th>Required Qualification</th>

                              <th>City</th>

                              <th>Positions</th>

                              <th>Matches</th>

                              <th>Status</th>

                            </tr>

                          </thead>

                          <tbody>

                            {reqs.map(r => {

                              const active = r.is_active !== false
                              const busy = updating.includes(r.id)

                              return (

                                <tr
                                  key={r.id}
                                  style={{
                                    borderTop: "1px solid #e5e7eb",
                                    background: active ? "#fff" : "#f8fafc",
                                    color: active ? "#0f172a" : "#94a3b8"
                                  }}
                                >

                                  <td style={{
                                    paddingLeft: "40px",
                                    fontWeight: "600"
                                  }}>

                                    {r.specialties?.name}

                                    {r.source === "google_form" && (
                                      <span
                                        title="Submitted through Google Form"
                                        style={{
                                          display: "inline-block",
                                          marginLeft: "6px",
                                          fontSize: "8px",
                                          fontWeight: "700",
                                          color: "#2563eb",
                                          background: "#dbeafe",
                                          padding: "2px 4px",
                                          borderRadius: "3px",
                                          verticalAlign: "super",
                                          lineHeight: "1"
                                        }}
                                      >
                                        FORM
                                      </span>
                                    )}

                                  </td>

                                  <td style={{
                                    whiteSpace: "nowrap"
                                  }}>
                                    {formatDate(r.entry_date)}
                                  </td>

                                  <td>{r.required_qualification || "-"}</td>

                                  <td>
                                    {r.city ||
                                      r.hospitals?.cities?.name ||
                                      "-"}
                                  </td>

                                  <td>{r.positions}</td>

                                  <td>
                                    <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 5 }}>
                                      <Link
                                        href={`/requirements/${r.id}/matches`}
                                        style={{
                                          color: active ? "#2563eb" : "#94a3b8",
                                          pointerEvents: active ? "auto" : "none",
                                          textDecoration: "underline",
                                          fontWeight: 600
                                        }}
                                      >
                                        {r.match_count} existing matches
                                      </Link>
                                      <Link
                                        href={`/requirements/${r.id}/nearby`}
                                        aria-disabled={!active}
                                        style={{
                                          display: "inline-block",
                                          padding: "5px 8px",
                                          borderRadius: 6,
                                          border: "1px solid #0f766e",
                                          background: active ? "#f0fdfa" : "#f1f5f9",
                                          color: active ? "#0f766e" : "#94a3b8",
                                          pointerEvents: active ? "auto" : "none",
                                          textDecoration: "none",
                                          fontSize: 11,
                                          fontWeight: 700,
                                          whiteSpace: "nowrap"
                                        }}
                                      >
                                        Find nearby & relocation
                                      </Link>
                                    </div>
                                  </td>

                                  {/* INDIVIDUAL TOGGLE */}

                                  <td
                                    onClick={e => e.stopPropagation()}
                                  >

                                    <StatusButton
                                      active={active}
                                      busy={busy}
                                      onClick={() =>
                                        toggleRequirement(r.id, active)
                                      }
                                    />

                                  </td>

                                </tr>

                              )

                            })}

                          </tbody>

                        </table>

                      </td>
                    </tr>

                  )}

                </>

              )

            })}

            {!paginatedHospitals.length && (

              <tr>
                <td
                  colSpan="7"
                  style={{
                    textAlign: "center",
                    padding: "30px",
                    color: "#64748b"
                  }}
                >
                  No hospital requirements found.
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
              onClick={() => {
                setPage(p)
                setExpanded(null)
              }}
              style={{
                padding: "6px 10px",
                border: "1px solid #ddd",
                borderRadius: "4px",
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

      {/* LEGEND */}

      <div style={{
        marginTop: "16px",
        display: "flex",
        gap: "18px",
        flexWrap: "wrap",
        fontSize: "12px",
        color: "#64748b"
      }}>

        <span>
          <strong style={{ color: "#166534" }}>ON</strong> — Active requirement
        </span>

        <span>
          <strong style={{ color: "#64748b" }}>OFF</strong> — Fulfilled or inactive requirement
        </span>

        <span>
          Requirements are retained even when switched OFF.
        </span>

      </div>

    </div>

  )

}
