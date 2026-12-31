
"use client"

import { useEffect, useState } from "react"
import { supabase } from "../../../lib/supabase"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"

const SOURCE_OPTIONS = [
  "Direct",
  "Naukri",
  "Indeed",
  "LinkedIn",
  "SMS",
  "WhatsApp",
  "Email",
  "Ref",
]

export default function DoctorProfile() {

  const [isAdmin, setIsAdmin] = useState(false)

  const { id } = useParams()
  const router = useRouter()

  const [doctor, setDoctor] = useState(null)
  const [specialties, setSpecialties] = useState([])
  const [saving, setSaving] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const [timeline, setTimeline] = useState([])
  const [matchingRequirements, setMatchingRequirements] = useState([])
  const [requirementsLoading, setRequirementsLoading] = useState(false)

  useEffect(() => {

    const user = localStorage.getItem("medpact_user")

    if (user && user.trim().toLowerCase() === "admin") {
      setIsAdmin(true)
    }

    loadDoctor()
    loadSpecialties()
    loadTimeline()

  }, [id])

  async function loadDoctor() {

    const { data, error } = await supabase
      .from("doctors")
      .select(`
        id,
        name,
        qualification,
        specialty_id,
        experience_years,
        medpact_score,
        phone,
        email,
        city,
        preferred_location,
        expected_ctc,
        availability_status,
        source,
        remarks
      `)
      .eq("id", id)
      .single()

    if (error) {
      console.log(error)
      return
    }

    setDoctor(data)
    if (data.specialty_id) loadMatchingRequirements(data.specialty_id)
    else setMatchingRequirements([])
  }

  async function loadMatchingRequirements(specialtyId) {
    setRequirementsLoading(true)
    const { data, error } = await supabase
      .from("requirements")
      .select("id,city,state,location,positions,experience_required,salary_min,salary_max,status,priority,created_at,hospitals(hospital_name,city,state,phone,email),specialties(name)")
      .eq("specialty_id", specialtyId)
      .eq("is_active", true)
      .eq("status", "open")
      .order("created_at", { ascending: false })
    if (error) {
      console.error("Error loading matching hospital requirements:", error)
      setMatchingRequirements([])
    } else {
      setMatchingRequirements(data || [])
    }
    setRequirementsLoading(false)
  }

  async function loadSpecialties() {

    const { data, error } = await supabase
      .from("specialties")
      .select("id,name")
      .order("name")

    if (error) {
      console.log(error)
      return
    }

    setSpecialties(data || [])

  }

  async function loadTimeline() {

    const { data, error } = await supabase
      .from("shortlists")
      .select(`
        id,
        status,
        remarks,
        created_at,
        requirements(
          hospital_id,
          hospitals(hospital_name),
          specialties(name)
        )
      `)
      .eq("doctor_id", id)
      .order("created_at", { ascending: false })

    if (error) {
      console.log(error)
      return
    }

    setTimeline(data || [])

  }

  function formatDate(date) {

    if (!date) return "-"

    const d = new Date(date)

    return d.toLocaleDateString("en-GB")

  }

  function timelineColor(status) {

    switch (status) {

      case "shortlisted":
        return "#f59e0b"

      case "interview_assigned":
        return "#3b82f6"

      case "interview_completed":
        return "#fb923c"

      case "offer_released":
        return "#8b5cf6"

      case "placement_done":
        return "#16a34a"

      case "rejected":
        return "#ef4444"

      default:
        return "#64748b"

    }

  }

  function updateField(field, value) {

    setDoctor(prev => ({
      ...prev,
      [field]: value
    }))

  }

  async function saveDoctor() {

    const confirmChange = confirm("Save changes to doctor profile?")

    if (!confirmChange) return

    setSaving(true)

    const { error } = await supabase
      .from("doctors")
      .update({
        name: doctor.name,
        qualification: doctor.qualification,
        specialty_id: doctor.specialty_id || null,
        experience_years: doctor.experience_years || null,
        medpact_score: Number(doctor.medpact_score),
        phone: doctor.phone,
        email: doctor.email,
        city: doctor.city,
        preferred_location: doctor.preferred_location,
        expected_ctc: doctor.expected_ctc || null,
        availability_status: doctor.availability_status,
        source: doctor.source || null,
        remarks: doctor.remarks
      })
      .eq("id", id)

    setSaving(false)

    if (error) {
      console.log(error)
      alert("Error updating doctor: " + error.message)
      return
    }

    alert("Doctor updated successfully")
    setIsEditing(false)

  }

  if (!doctor) {

    return (
      <div style={{ padding: "30px" }}>
        Loading doctor...
      </div>
    )

  }

  // Preserve historical source values that are not in the dropdown.
  const sourceIsCustom =
    doctor.source &&
    !SOURCE_OPTIONS.includes(doctor.source)

  return (

    <div style={{ color: "#0f172a" }}>

      <div style={{ marginBottom: "20px" }}>
        <Link href="/doctors">← Back to Doctors</Link>
      </div>

      <div className="doctor-edit-form" style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: "12px",
        padding: "20px",
        width: "100%",
        maxWidth: "1040px",
        boxShadow: "0 2px 10px rgba(15,23,42,.04)"
      }}>

        <div className="doctor-edit-heading"><div><h2 style={{ margin: 0, fontSize: 21, color: "#1d4ed8" }}>Doctor Profile</h2><span style={{ color: "#64748b", fontSize: 11 }}>{isEditing ? "Editing doctor details" : "Profile details · Read only"}</span></div>{isEditing ? <button type="button" onClick={() => { loadDoctor(); setIsEditing(false) }} style={{ padding: "7px 12px", border: "1px solid #cbd5e1", borderRadius: 7, background: "#fff", color: "#475569", fontWeight: 700 }}>Cancel</button> : <button type="button" onClick={() => setIsEditing(true)} style={{ padding: "8px 15px", border: 0, borderRadius: 8, background: "linear-gradient(90deg,#2563eb,#0f766e)", color: "#fff", fontWeight: 800, cursor: "pointer" }}>✎ Edit Details</button>}</div>

        {/* Name */}

        <p>
          <b>Name</b><br />
          <input
            disabled={!isEditing}
            value={doctor.name || ""}
            onChange={(e) => updateField("name", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Qualification */}

        <p>
          <b>Qualification</b><br />
          <input
            disabled={!isEditing}
            value={doctor.qualification || ""}
            onChange={(e) => updateField("qualification", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Specialty */}

        <p>
          <b>Specialty</b><br />
          <select
            disabled={!isEditing}
            value={doctor.specialty_id || ""}
            onChange={(e) =>
              updateField(
                "specialty_id",
                e.target.value ? Number(e.target.value) : null
              )
            }
            style={{ width: "100%", padding: "8px" }}
          >

            <option value="">Select Specialty</option>

            {specialties.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}

          </select>
        </p>

        {/* Experience */}

        <p>
          <b>Experience (Years)</b><br />
          <input
            disabled={!isEditing}
            type="number"
            value={doctor.experience_years ?? ""}
            onChange={(e) => updateField("experience_years", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Phone */}

        <p>
          <b>Phone</b><br />
          <input
            disabled={!isEditing}
            value={doctor.phone || ""}
            onChange={(e) => updateField("phone", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Email */}

        <p>
          <b>Email</b><br />
          <input
            disabled={!isEditing}
            value={doctor.email || ""}
            onChange={(e) => updateField("email", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* City */}

        <p>
          <b>City</b><br />
          <input
            disabled={!isEditing}
            value={doctor.city || ""}
            onChange={(e) => updateField("city", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Preferred Location */}

        <p>
          <b>Preferred Relocation City</b><br />
          <input
            disabled={!isEditing}
            value={doctor.preferred_location || ""}
            onChange={(e) => updateField("preferred_location", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Expected CTC */}

        <p>
          <b>Expected CTC</b><br />
          <input
            disabled={!isEditing}
            type="number"
            value={doctor.expected_ctc ?? ""}
            onChange={(e) => updateField("expected_ctc", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Availability */}

        <p>
          <b>Availability</b><br />
          <select
            disabled={!isEditing}
            value={doctor.availability_status || ""}
            onChange={(e) => updateField("availability_status", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          >

            <option value="available">Available</option>
            <option value="not_available">Not Available</option>
            <option value="in_process">In Process</option>

          </select>
        </p>

        {/* Source */}

        <p>
          <b>Source</b><br />

          <select
            disabled={!isEditing}
            value={
              sourceIsCustom
                ? "__custom__"
                : doctor.source || ""
            }
            onChange={(e) => {
              const value = e.target.value

              if (value === "__custom__") return

              updateField("source", value)
            }}
            style={{
              width: "100%",
              padding: "9px",
              border: "1px solid #d1d5db",
              borderRadius: "5px",
              background: "#fff"
            }}
          >

            <option value="">Not Specified</option>

            {sourceIsCustom && (
              <option value="__custom__">
                Existing value: {doctor.source}
              </option>
            )}

            {SOURCE_OPTIONS.map(source => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}

          </select>

          <small style={{ color: "#64748b" }}>
            Select where this doctor's details were sourced from.
          </small>

        </p>

        {/* Medpact Score */}
        <p>
          <b>Medpact Score (out of 100)</b><br />
          <input disabled={!isEditing} type="number" min="0" max="100" step="0.01"
            value={doctor.medpact_score ?? 94}
            onChange={(e) => updateField("medpact_score", e.target.value)}
            style={{ width: "100%", padding: "8px" }}
          />
        </p>

        {/* Remarks */}

        <p>
          <b>Remarks</b><br />
          <textarea
            disabled={!isEditing}
            value={doctor.remarks || ""}
            onChange={(e) => updateField("remarks", e.target.value)}
            rows="4"
            style={{
              width: "100%",
              padding: "10px",
              boxSizing: "border-box"
            }}
          />
        </p>

        {/* Save */}

        {isEditing && <button
          onClick={saveDoctor}
          disabled={saving}
          style={{
            padding: "10px 18px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: saving ? "not-allowed" : "pointer",
            opacity: saving ? 0.7 : 1
          }}
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>}

      </div>

      <style jsx global>{`
        .doctor-edit-form {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          grid-template-areas:
            "heading heading heading"
            "name name name"
            "qualification specialty experience"
            "phone city ctc"
            "email email email"
            "preferred availability source"
            "remarks remarks remarks"
            "score score score"
            "save save save";
          gap: 7px 12px;
          padding: 12px !important;
          background: linear-gradient(145deg, #ffffff 0%, #f8fbff 100%) !important;
          border: 1px solid #dbeafe !important;
          border-top: 4px solid #2563eb !important;
          border-radius: 14px !important;
        }
        .doctor-edit-heading {
          grid-area: heading;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-bottom: 7px;
          border-bottom: 1px solid #dbeafe;
        }
        .doctor-edit-form > p {
          margin: 0;
          min-width: 0;
          color: #334155;
          font-size: 12px;
          font-weight: 700;
          line-height: 1.35;
        }
        .doctor-edit-form > p:nth-of-type(1) { grid-area: name; }
        .doctor-edit-form > p:nth-of-type(2) { grid-area: qualification; }
        .doctor-edit-form > p:nth-of-type(3) { grid-area: specialty; }
         .doctor-edit-form > p:nth-of-type(4) { grid-area: experience; }
        .doctor-edit-form > p:nth-of-type(5) { grid-area: phone; }
        .doctor-edit-form > p:nth-of-type(6) { grid-area: email; }
        .doctor-edit-form > p:nth-of-type(7) { grid-area: city; }
        .doctor-edit-form > p:nth-of-type(8) { grid-area: preferred; }
        .doctor-edit-form > p:nth-of-type(9) { grid-area: ctc; }
        .doctor-edit-form > p:nth-of-type(10) { grid-area: availability; }
        .doctor-edit-form > p:nth-of-type(11) { grid-area: source; }
        .doctor-edit-form > p:nth-of-type(12) { grid-area: remarks; }
        .doctor-edit-form > p:nth-of-type(13) { grid-area: score; }
        .doctor-edit-form input,
        .doctor-edit-form select,
        .doctor-edit-form textarea {
          width: 100% !important;
          box-sizing: border-box;
          margin-top: 4px;
          padding: 7px 9px !important;
          min-height: 30px;
          border: 1px solid #cbd5e1 !important;
          border-radius: 7px !important;
          background: #fff;
          color: #0f172a;
          font: inherit;
          font-size: 13px;
          font-weight: 400;
          outline: none;
          transition: border-color .15s ease, box-shadow .15s ease;
        }
        .doctor-edit-form input:disabled,
        .doctor-edit-form select:disabled,
        .doctor-edit-form textarea:disabled {
          background: #f1f5f9 !important;
          color: #334155 !important;
          border-color: #e2e8f0 !important;
          opacity: 1;
          cursor: default;
        }
        .doctor-edit-form input:focus,
        .doctor-edit-form select:focus,
        .doctor-edit-form textarea:focus {
          border-color: #2563eb !important;
          box-shadow: 0 0 0 3px rgba(37,99,235,.11);
        }
         .doctor-edit-form textarea { min-height: 42px; max-height: 54px; resize: vertical; }
        .doctor-edit-form small {
          color: #64748b;
          font-size: 10px;
          font-weight: 500;
        }
        .doctor-edit-form > button {
          grid-area: save;
          justify-self: start;
          padding: 9px 20px !important;
          border-radius: 8px !important;
          background: linear-gradient(90deg, #2563eb, #0f766e) !important;
          font-weight: 800;
          box-shadow: 0 3px 8px rgba(37,99,235,.18);
        }
        @media (max-width: 680px) {
          .doctor-edit-form {
            grid-template-columns: 1fr;
            grid-template-areas:
              "heading" "name" "qualification" "specialty" "experience"
              "phone" "city" "email" "preferred" "ctc"
              "availability" "source" "remarks" "score" "save";
            padding: 14px !important;
          }
          
        }
      `}</style>

      <div style={{ marginTop: "20px" }}>

        {isAdmin && (

          <button
            onClick={async () => {

              const confirmDelete = confirm(
                "Are you sure you want to delete this doctor?"
              )

              if (!confirmDelete) return

              const { error } = await supabase
                .from("doctors")
                .delete()
                .eq("id", id)

              if (error) {
                alert("Error deleting doctor: " + error.message)
                return
              }

              alert("Doctor deleted")

              router.push("/doctors")

            }}
            style={{
              padding: "10px 18px",
              background: "#ef4444",
              color: "#fff",
              border: "none",
              borderRadius: "6px",
              cursor: "pointer"
            }}
          >
            Delete Doctor
          </button>

        )}

      </div>

      <hr style={{ margin: "30px 0" }} />

      <h3>Recruitment Timeline</h3>

      {timeline.length === 0 && (
        <p>No recruitment history.</p>
      )}

      {timeline.map(t => (

        <div
          key={t.id}
          style={{
            border: "1px solid #e5e7eb",
            padding: "15px",
            marginBottom: "12px",
            borderRadius: "8px"
          }}
        >

          <div
            style={{
              display: "inline-block",
              padding: "4px 10px",
              borderRadius: "20px",
              background: timelineColor(t.status),
              color: "#fff",
              fontSize: "12px",
              marginBottom: "10px"
            }}
          >
            {t.status.replaceAll("_", " ")}
          </div>

          <p>
            <b>Hospital:</b>{" "}
            {t.requirements?.hospitals?.hospital_name}
          </p>

          <p>
            <b>Specialty:</b>{" "}
            {t.requirements?.specialties?.name}
          </p>

          <p>
            <b>Date:</b>{" "}
            {formatDate(t.created_at)}
          </p>

          <p>
            <b>Remarks:</b>{" "}
            {t.remarks || "-"}
          </p>

        </div>

      ))}


      <section style={{ margin: "26px 0" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ marginBottom: 4 }}>Hospitals with Matching Requirements</h3>
            <p style={{ color: "#64748b", fontSize: 13, marginTop: 0 }}>Open, active hospital requirements for this doctor's specialty.</p>
          </div>
          <span style={{ background: "#dcfce7", color: "#166534", padding: "6px 11px", borderRadius: 20, fontWeight: 700, fontSize: 13 }}>
            {matchingRequirements.length} open {matchingRequirements.length === 1 ? "requirement" : "requirements"}
          </span>
        </div>
        {requirementsLoading ? <p style={{ color: "#64748b" }}>Loading matching hospital requirements...</p> :
          !doctor.specialty_id ? <p style={{ padding: 16, background: "#fff7ed", border: "1px solid #fed7aa", borderRadius: 8, color: "#9a3412" }}>Assign a specialty to this doctor to see matching hospital requirements.</p> :
          matchingRequirements.length === 0 ? <p style={{ padding: 16, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 8, color: "#64748b" }}>There are currently no open hospital requirements for this specialty.</p> :
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(280px,1fr))", gap: 12 }}>
            {matchingRequirements.map(req => (
              <div key={req.id} style={{ background: "#fff", border: "1px solid #bbf7d0", borderLeft: "4px solid #16a34a", borderRadius: 9, padding: 15 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4, minWidth: 0 }}>
                    <strong style={{ fontSize: 15 }}>{req.hospitals?.hospital_name || "Hospital not recorded"}</strong>
                    <span style={{ color: "#64748b", fontSize: 11, fontWeight: 600 }}>
                      Requirement date: {req.created_at ? new Date(req.created_at).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "Not recorded"}
                    </span>
                  </div>
                  <span style={{ background: "#dcfce7", color: "#166534", padding: "3px 7px", borderRadius: 5, fontSize: 11, fontWeight: 700, flexShrink: 0 }}>OPEN</span>
                </div>
                <div style={{ color: "#475569", fontSize: 13, marginTop: 7 }}>📍 {[req.city || req.location || req.hospitals?.city, req.state || req.hospitals?.state].filter(Boolean).join(", ") || "Location not recorded"}</div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 10, fontSize: 12, color: "#334155" }}>
                  <span><b>Positions:</b> {req.positions ?? "—"}</span>
                  <span><b>Experience:</b> {req.experience_required ?? "—"} yrs</span>
                  {req.priority && <span><b>Priority:</b> {req.priority}</span>}
                </div>
                {(req.salary_min || req.salary_max) && <p style={{ fontSize: 12, marginBottom: 0, color: "#475569" }}><b>Salary:</b> {req.salary_min ? "₹" + Number(req.salary_min).toLocaleString("en-IN") : "—"} – {req.salary_max ? "₹" + Number(req.salary_max).toLocaleString("en-IN") : "—"}</p>}
                <div style={{ display: "flex", gap: 12, marginTop: 12, alignItems: "center", flexWrap: "wrap" }}>
                  {req.hospitals?.phone && <a href={"tel:" + req.hospitals.phone} style={{ color: "#2563eb", fontWeight: 700, fontSize: 12 }}>☎ Hospital</a>}
                  {req.hospitals?.email && <a href={"mailto:" + req.hospitals.email} style={{ color: "#2563eb", fontWeight: 700, fontSize: 12 }}>✉ Email</a>}
                  <Link href={"/requirements/" + req.id + "/matches"} style={{ marginLeft: "auto", background: "#2563eb", color: "#fff", textDecoration: "none", padding: "7px 10px", borderRadius: 6, fontSize: 12, fontWeight: 700 }}>View requirement</Link>
                </div>
              </div>
            ))}
          </div>}
      </section>


    </div>

  )

}
