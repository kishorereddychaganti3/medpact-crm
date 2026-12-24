"use client"

import { useCallback, useEffect, useState } from "react"

const TABS = [
  ["overview", "Overview"],
  ["doctors", "All Doctors"],
  ["colleges", "Medical Colleges"],
  ["facilities", "Hospitals & Owners"],
  ["districts", "District Coverage"],
  ["sources", "Source Registry"],
  ["jobs", "Collection Jobs"],
  ["review", "Verification Queue"]
]

const SOURCE_TYPES = [
  ["national_register", "National register"],
  ["state_council", "State medical council"],
  ["medical_college", "Medical college"],
  ["hospital", "Hospital / clinic"],
  ["facility_registry", "Facility registry"],
  ["professional_association", "Professional association"],
  ["public_directory", "Public professional directory"],
  ["licensed_provider", "Licensed data provider"],
  ["other", "Other"]
]

const ACCESS_METHODS = [
  ["manual_review", "Manual review"],
  ["public_page_review", "Public page review"],
  ["official_api", "Official API"],
  ["permitted_export", "Permitted export"],
  ["licensed_dataset", "Licensed dataset"]
]

const card = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 14, padding: 18 }
const input = { width: "100%", boxSizing: "border-box", padding: "10px 12px", border: "1px solid #cbd5e1", borderRadius: 8, background: "#fff", color: "#0f172a" }
const primaryButton = { border: 0, borderRadius: 8, padding: "10px 15px", background: "#0f766e", color: "#fff", fontWeight: 700, cursor: "pointer" }
const secondaryButton = { border: "1px solid #cbd5e1", borderRadius: 8, padding: "9px 13px", background: "#fff", color: "#334155", fontWeight: 650, cursor: "pointer" }

function Label({ children }) {
  return <label style={{ display: "block", fontSize: 12, color: "#64748b", fontWeight: 700, marginBottom: 6 }}>{children}</label>
}

function Status({ value }) {
  const colors = {
    verified: ["#dcfce7", "#166534"],
    active: ["#dcfce7", "#166534"],
    active_employed: ["#dcfce7", "#166534"],
    current_verified: ["#dcfce7", "#166534"],
    planned: ["#f1f5f9", "#475569"],
    queued: ["#dbeafe", "#1d4ed8"],
    running: ["#fef3c7", "#92400e"],
    failed: ["#fee2e2", "#991b1b"],
    pending: ["#fef3c7", "#92400e"],
    unknown: ["#f1f5f9", "#475569"]
  }
  const [background, color] = colors[value] || ["#f1f5f9", "#475569"]
  return <span style={{ display: "inline-block", background, color, padding: "4px 8px", borderRadius: 20, fontSize: 11, fontWeight: 750 }}>{String(value || "unknown").replaceAll("_", " ")}</span>
}

function Metric({ label, value, hint }) {
  return <div style={card}>
    <div style={{ color: "#64748b", fontSize: 12, fontWeight: 650 }}>{label}</div>
    <div style={{ fontSize: 30, fontWeight: 800, color: "#0f172a", marginTop: 7 }}>{Number(value || 0).toLocaleString("en-IN")}</div>
    {hint && <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 5 }}>{hint}</div>}
  </div>
}

function Empty({ title, detail }) {
  return <div style={{ padding: 34, textAlign: "center", color: "#64748b" }}>
    <div style={{ fontWeight: 750, color: "#334155", marginBottom: 6 }}>{title}</div>
    <div style={{ fontSize: 13 }}>{detail}</div>
  </div>
}

function paramsWithFilters(page, pageSize, filters) {
  const params = new URLSearchParams({ page: String(page), pageSize: String(pageSize) })
  Object.entries(filters || {}).forEach(([key, value]) => { if (value) params.set(key, value) })
  return params.toString()
}

function Pagination({ page, total, pageSize = 25, onChange }) {
  const totalPages = Math.max(1, Math.ceil((total || 0) / pageSize))
  const first = total ? (page - 1) * pageSize + 1 : 0
  const last = Math.min(page * pageSize, total || 0)
  return <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginTop: 14, color: "#64748b", fontSize: 12 }}>
    <span>Showing {first.toLocaleString("en-IN")}–{last.toLocaleString("en-IN")} of {(total || 0).toLocaleString("en-IN")} · Page {page} of {totalPages}</span>
    <div style={{ display: "flex", gap: 7 }}>
      <button type="button" style={secondaryButton} disabled={page <= 1} onClick={() => onChange(Math.max(1, page - 1))}>Previous</button>
      <button type="button" style={secondaryButton} disabled={page >= totalPages} onClick={() => onChange(Math.min(totalPages, page + 1))}>Next</button>
    </div>
  </div>
}

export default function NationalDoctorsPage() {
  const [tab, setTab] = useState("overview")
  const [stats, setStats] = useState({})
  const [recentJobs, setRecentJobs] = useState([])
  const [doctors, setDoctors] = useState([])
  const [totalDoctors, setTotalDoctors] = useState(0)
  const [colleges, setColleges] = useState([])
  const [totalColleges, setTotalColleges] = useState(0)
  const [collegePage, setCollegePage] = useState(1)
  const [facilities, setFacilities] = useState([])
  const [totalFacilities, setTotalFacilities] = useState(0)
  const [facilityPage, setFacilityPage] = useState(1)
  const [districts, setDistricts] = useState([])
  const [totalDistricts, setTotalDistricts] = useState(0)
  const [districtPage, setDistrictPage] = useState(1)
  const [sources, setSources] = useState([])
  const [totalSources, setTotalSources] = useState(0)
  const [sourcePage, setSourcePage] = useState(1)
  const [jobs, setJobs] = useState([])
  const [totalJobs, setTotalJobs] = useState(0)
  const [jobPage, setJobPage] = useState(1)
  const [reviews, setReviews] = useState([])
  const [totalReviews, setTotalReviews] = useState(0)
  const [reviewPage, setReviewPage] = useState(1)
  const [search, setSearch] = useState("")
  const [phoneAvailability, setPhoneAvailability] = useState("")
  const [emailAvailability, setEmailAvailability] = useState("")
  const [tabFilters, setTabFilters] = useState({})
  const setFilter = (tabName, key, value) => setTabFilters(current => ({ ...current, [tabName]: { ...(current[tabName] || {}), [key]: value } }))
  const [page, setPage] = useState(1)
  const [showSourceForm, setShowSourceForm] = useState(false)
  const [sourceForm, setSourceForm] = useState({ source_name: "", source_type: "hospital", base_url: "", state: "", access_method: "manual_review", collection_notes: "" })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  const api = useCallback(async (url, options = {}) => {
    const response = await fetch(url, {
      ...options,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    })
    const result = await response.json().catch(() => ({}))
    if (response.status === 401) {
      window.location.href = "/login"
      throw new Error("Please sign in again.")
    }
    if (!response.ok || result.success === false) throw new Error(result.error || "Request failed.")
    return result
  }, [])

  const loadCore = useCallback(async () => {
    setError("")
    setLoading(true)
    try {
      const [overview, sourceResult, jobResult, reviewResult] = await Promise.all([
        api("/api/national-doctors/overview"),
        api(`/api/national-doctors/sources?${paramsWithFilters(sourcePage, 25, tabFilters.sources)}`),
        api(`/api/national-doctors/jobs?${paramsWithFilters(jobPage, 25, tabFilters.jobs)}`),
        api(`/api/national-doctors/review?${paramsWithFilters(reviewPage, 25, tabFilters.review)}`)
      ])
      setStats(overview.stats || {})
      setRecentJobs(overview.recentJobs || [])
      setSources(sourceResult.sources || [])
      setTotalSources(sourceResult.total || 0)
      setJobs(jobResult.jobs || [])
      setTotalJobs(jobResult.total || 0)
      setReviews(reviewResult.reviews || [])
      setTotalReviews(reviewResult.total || 0)
    } catch (e) {
      setError(e.message || "Unable to load the National Doctor Database.")
    } finally {
      setLoading(false)
    }
  }, [api, sourcePage, jobPage, reviewPage, tabFilters])

  const loadDoctors = useCallback(async () => {
    setError("")
    try {
      const params = new URLSearchParams({
        search,
        phoneAvailability,
        emailAvailability,
        state: tabFilters.doctors?.doctorState || "",
        specialty: tabFilters.doctors?.doctorSpecialty || "",
        employment: tabFilters.doctors?.doctorEmployment || "",
        recordType: tabFilters.doctors?.doctorRecordType || "",
        page: String(page),
        pageSize: "25"
      })
      const result = await api(`/api/national-doctors/doctors?${params.toString()}`)
      setDoctors(result.doctors || [])
      setTotalDoctors(result.total || 0)
    } catch (e) {
      setError(e.message || "Unable to load doctor records.")
    }
  }, [api, search, phoneAvailability, emailAvailability, page, tabFilters.doctorState, tabFilters.doctorSpecialty, tabFilters.doctorEmployment, tabFilters.doctorRecordType])

  const loadColleges = useCallback(async () => {
    try {
      const result = await api(`/api/national-doctors/colleges?${paramsWithFilters(collegePage, 25, tabFilters.colleges)}`)
      setColleges(result.colleges || [])
      setTotalColleges(result.total || 0)
    } catch (e) {
      setError(e.message || "Unable to load medical colleges.")
    }
  }, [api, collegePage, tabFilters])

  const loadFacilities = useCallback(async () => {
    try {
      const result = await api(`/api/national-doctors/facilities?${paramsWithFilters(facilityPage, 25, tabFilters.facilities)}`)
      setFacilities(result.facilities || [])
      setTotalFacilities(result.total || 0)
    } catch (e) {
      setError(e.message || "Unable to load hospital records.")
    }
  }, [api, facilityPage, tabFilters])

  const loadDistricts = useCallback(async () => {
    try {
      const result = await api(`/api/national-doctors/districts?${paramsWithFilters(districtPage, 25, tabFilters.districts)}`)
      setDistricts(result.districts || [])
      setTotalDistricts(result.total || 0)
    } catch (e) {
      setError(e.message || "Unable to load district coverage.")
    }
  }, [api, districtPage, tabFilters])

  useEffect(() => { loadCore() }, [loadCore])
  useEffect(() => { if (tab === "doctors") loadDoctors() }, [tab, loadDoctors])
  useEffect(() => { if (tab === "colleges") loadColleges() }, [tab, loadColleges])
  useEffect(() => { if (tab === "facilities") loadFacilities() }, [tab, loadFacilities])
  useEffect(() => { if (tab === "districts") loadDistricts() }, [tab, loadDistricts])

  async function addSource(event) {
    event.preventDefault()
    setSaving(true)
    setError("")
    setNotice("")
    try {
      await api("/api/national-doctors/sources", {
        method: "POST",
        body: JSON.stringify(sourceForm)
      })
      setSourceForm({ source_name: "", source_type: "hospital", base_url: "", state: "", access_method: "manual_review", collection_notes: "" })
      setShowSourceForm(false)
      setNotice("Source added to the registry. It is marked Planned until its collection method is reviewed.")
      await loadCore()
    } catch (e) {
      setError(e.message || "Unable to add source.")
    } finally {
      setSaving(false)
    }
  }

  return <main style={{ maxWidth: 1500, margin: "0 auto", color: "#0f172a" }}>
    <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 22 }}>
      <div>
        <div style={{ color: "#0f766e", fontSize: 11, fontWeight: 800, letterSpacing: 1.4, textTransform: "uppercase" }}>Medpact Intelligence</div>
        <h1 style={{ margin: "5px 0", fontSize: 29, letterSpacing: -0.7 }}>National Doctor Database</h1>
        <p style={{ margin: 0, color: "#64748b", fontSize: 13 }}>Allopathic doctors · All India · All specialities · Internal access</p>
      </div>
      <button style={secondaryButton} onClick={loadCore} disabled={loading}>{loading ? "Refreshing..." : "↻ Refresh data"}</button>
    </header>

    {error && <div role="alert" style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b", borderRadius: 9, padding: 12, marginBottom: 14 }}>{error}</div>}
    {notice && <div role="status" style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#166534", borderRadius: 9, padding: 12, marginBottom: 14 }}>{notice}</div>}

    <div style={{ display: "flex", gap: 5, flexWrap: "wrap", borderBottom: "1px solid #e2e8f0", marginBottom: 20 }}>
      {TABS.map(([id, label]) => <button key={id} onClick={() => setTab(id)} style={{ border: 0, borderBottom: tab === id ? "3px solid #0f766e" : "3px solid transparent", background: "transparent", padding: "12px 14px", color: tab === id ? "#0f766e" : "#64748b", fontWeight: 750, cursor: "pointer" }}>{label}</button>)}
    </div>

    {tab === "overview" && <>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(175px,1fr))", gap: 12, marginBottom: 16 }}>
        <Metric label="Unique doctor profiles" value={stats.totalDoctors} hint="Master records, excluding merged duplicates"/>
        <Metric label="Private-sector doctors" value={stats.privateDoctors} hint="Recruitment database scope"/>
        <Metric label="Medical college faculty" value={stats.collegeFaculty} hint="Kept separate from private recruitment"/>
        <Metric label="MBBS medical colleges" value={stats.medicalColleges} hint="All states represented in the database"/>
        <Metric label="Districts tracked" value={stats.districtsTracked} hint="Across all states represented in the database"/>
        <Metric label="Verified profiles" value={stats.verifiedProfiles} hint="Full profile verification status"/>
        <Metric label="Professional emails" value={stats.professionalEmails} hint="Published professional contact records"/>
        <Metric label="Professional phones" value={stats.professionalPhones} hint="Published professional contact records"/>
        <Metric label="Hospitals / facilities" value={stats.hospitals} hint="Separate facility directory"/>
        <Metric label="Owner / management contacts" value={stats.hospitalManagementContacts} hint="Separate public professional contacts"/>
        <Metric label="Registered sources" value={stats.sources} hint="Official and permitted source registry"/>
        <Metric label="Pending reviews" value={stats.pendingReviews} hint="Records requiring human review"/>
      </div>
      <div style={{ ...card, marginBottom: 16, borderLeft: "4px solid #d97706" }}>
        <div style={{ fontWeight: 800, marginBottom: 5 }}>Collection engine setup is the next stage</div>
        <div style={{ color: "#64748b", fontSize: 13, lineHeight: 1.6 }}>The database and internal dashboard are being established first. Sources are registered as Planned until their access conditions and collection adapters are checked. No automated harvesting or bulk contact collection is running yet.</div>
      </div>
      <section style={card}>
        <h2 style={{ margin: "0 0 14px", fontSize: 17 }}>Recent collection activity</h2>
        {recentJobs.length ? <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 650 }}>
          <thead><tr>{["Job type", "State", "Speciality", "Status", "Created"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11 }}>{x}</th>)}</tr></thead>
          <tbody>{recentJobs.map(job => <tr key={job.id}><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.job_type}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.state || "All India"}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.speciality || "All specialities"}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={job.status}/></td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{new Date(job.created_at).toLocaleString("en-IN")}</td></tr>)}</tbody>
        </table></div> : <Empty title="No collection jobs yet" detail="Collection jobs will appear here after source connectors are configured."/>}
      </section>
    </>}

    {tab === "doctors" && <section style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <div><h2 style={{ margin: 0, fontSize: 18 }}>Doctor profiles</h2><p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 12 }}>{totalDoctors.toLocaleString("en-IN")} records</p></div>
        <button style={secondaryButton} onClick={loadDoctors}>Search / refresh</button>
      </div>
      <form onSubmit={event => { event.preventDefault(); setPage(1); loadDoctors() }} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10, marginBottom: 16 }}>
        <div><Label>Doctor name</Label><input style={input} value={search} onChange={e => setSearch(e.target.value)} placeholder="Search full name"/></div>
        <div><Label>State</Label><input style={input} value={tabFilters.doctors?.doctorState || ""} onChange={e => setFilter("doctors", "doctorState", e.target.value)} placeholder="Any state"/></div>
        <div><Label>Speciality</Label><input style={input} value={tabFilters.doctors?.doctorSpecialty || ""} onChange={e => setFilter("doctors", "doctorSpecialty", e.target.value)} placeholder="Any speciality"/></div>
        <div><Label>Employment status</Label><select style={input} value={tabFilters.doctors?.doctorEmployment || ""} onChange={e => setFilter("doctors", "doctorEmployment", e.target.value)}><option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option><option value="unknown">Unknown</option></select></div>
        <div><Label>Record type</Label><select style={input} value={tabFilters.doctors?.doctorRecordType || ""} onChange={e => setFilter("doctors", "doctorRecordType", e.target.value)}><option value="">All record types</option><option value="private_sector">Private sector</option><option value="college_faculty_only">College faculty</option><option value="public_sector_reference">Public reference</option><option value="unknown">Unclassified</option></select></div>
        <div><Label>Phone number availability</Label><select style={input} value={phoneAvailability} onChange={e => { setPhoneAvailability(e.target.value); setPage(1) }}><option value="">All doctors</option><option value="available">Phone available</option><option value="unavailable">Phone unavailable</option></select></div>
        <div><Label>Email availability</Label><select style={input} value={emailAvailability} onChange={e => { setEmailAvailability(e.target.value); setPage(1) }}><option value="">All doctors</option><option value="available">Email available</option><option value="unavailable">Email unavailable</option></select></div>
        <div style={{ display: "flex", alignItems: "end" }}><button style={{ ...primaryButton, width: "100%" }} type="submit">Apply filters</button></div>
      </form>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1550 }}>
        <thead><tr>{["Doctor", "Record type", "Speciality", "Location", "Phone", "Email", "Current workplace", "Designation", "Employment evidence", "Registration", "Profile", "Confidence"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11, whiteSpace: "nowrap" }}>{x}</th>)}</tr></thead>
        <tbody>{doctors.map(doctor => <tr key={doctor.id}>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", fontWeight: 750 }}>{doctor.full_name}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", whiteSpace: "nowrap" }}>{({ private_sector: "Private sector", college_faculty_only: "College faculty", public_sector_reference: "Public reference", unknown: "Unclassified" })[doctor.recruitment_scope] || "Unclassified"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{doctor.primary_specialty || "—"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{[doctor.city, doctor.state].filter(Boolean).join(", ") || "—"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 145 }}>
            {doctor.professional_phones?.length ? doctor.professional_phones.map(phone => <div key={phone}><a href={`tel:${phone.replace(/[^+0-9]/g, "")}`} style={{ color: "#0f766e", textDecoration: "none", whiteSpace: "nowrap" }}>{phone}</a></div>) : <span style={{ color: "#94a3b8" }}>Not published</span>}
          </td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 190 }}>
            {doctor.professional_emails?.length ? doctor.professional_emails.map(email => <div key={email}><a href={`mailto:${email}`} style={{ color: "#0f766e", textDecoration: "none", overflowWrap: "anywhere" }}>{email}</a></div>) : <span style={{ color: "#94a3b8" }}>Not published</span>}
          </td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={doctor.registration_status}/></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 190 }}>
            {doctor.current_employment?.facility_name || "Not verified"}
            {doctor.current_employment?.city && <div style={{ color: "#64748b", fontSize: 11, marginTop: 3 }}>{doctor.current_employment.city}{doctor.current_employment.state ? `, ${doctor.current_employment.state}` : ""}</div>}
          </td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 145 }}>{doctor.current_employment?.designation || "—"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 150 }}>
            {doctor.current_employment ? <><Status value={doctor.current_employment.employment_status}/>{doctor.current_employment.last_verified_at && <div style={{ color: "#94a3b8", fontSize: 10, marginTop: 4 }}>Checked {new Date(doctor.current_employment.last_verified_at).toLocaleDateString("en-IN")}</div>}</> : <Status value="unknown"/>}
          </td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={doctor.profile_status}/></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{doctor.confidence_score == null ? "—" : `${doctor.confidence_score}%`}</td>
        </tr>)}
        {!doctors.length && <tr><td colSpan={12}><Empty title="No doctor profiles collected yet" detail="Doctor records will appear after authorised sources are connected or approved data is imported."/></td></tr>}</tbody>
      </table></div>
      <Pagination page={page} total={totalDoctors} onChange={setPage}/>
    </section>}

    {tab === "colleges" && <section style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <div><h2 style={{ margin: 0, fontSize: 18 }}>Medical colleges and teaching institutions</h2><p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 12 }}>{totalColleges.toLocaleString("en-IN")} institutions currently listed</p></div>
        <button style={secondaryButton} onClick={loadColleges}>Refresh colleges</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10, marginBottom: 14 }}>
        <div><Label>Institution name</Label><input style={input} value={tabFilters.colleges?.search || ""} onChange={e => setFilter("colleges", "search", e.target.value)} placeholder="Search college"/></div>
        <div><Label>State</Label><input style={input} value={tabFilters.colleges?.state || ""} onChange={e => setFilter("colleges", "state", e.target.value)} placeholder="Any state"/></div>
        <div><Label>District</Label><input style={input} value={tabFilters.colleges?.district || ""} onChange={e => setFilter("colleges", "district", e.target.value)} placeholder="Any district"/></div>
        <div><Label>Ownership</Label><select style={input} value={tabFilters.colleges?.ownership || ""} onChange={e => setFilter("colleges", "ownership", e.target.value)}><option value="">All ownership</option><option value="private">Private</option><option value="government">Government</option></select></div>
        <div><Label>NMC recognition</Label><select style={input} value={tabFilters.colleges?.nmcStatus || ""} onChange={e => setFilter("colleges", "nmcStatus", e.target.value)}><option value="">All statuses</option><option value="recognized">Recognized</option><option value="not_recognized">Not recognized</option><option value="proposed">Proposed</option><option value="unknown">Unknown</option></select></div>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1100 }}>
        <thead><tr>{["College / institution", "District", "City", "Ownership", "Category", "NMC status", "Public contact", "Website"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11, whiteSpace: "nowrap" }}>{x}</th>)}</tr></thead>
        <tbody>{colleges.map(college => <tr key={college.id}>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", fontWeight: 750, minWidth: 220 }}>{college.institution_name}<div style={{ color: "#94a3b8", fontSize: 10, marginTop: 3 }}>{college.institution_type?.replaceAll("_", " ")}</div></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{college.district || "—"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{college.city || "—"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{String(college.ownership_type || "unknown").replaceAll("_", " ")}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{college.college_category || "—"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={college.nmc_recognition_status}/></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 160 }}>{college.public_phone || "—"}{college.public_email && <div style={{ fontSize: 11, color: "#64748b" }}>{college.public_email}</div>}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{college.website ? <a href={college.website} target="_blank" rel="noreferrer" style={{ color: "#0f766e" }}>Open website</a> : "Not added"}</td>
        </tr>)}
        {!colleges.length && <tr><td colSpan={8}><Empty title="No medical colleges loaded" detail="College records will appear as official institution sources are verified and added."/></td></tr>}</tbody>
      </table></div>
      <Pagination page={collegePage} total={totalColleges} onChange={setCollegePage}/>
      <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 10 }}>NMC recognition is shown as Unknown until separately checked against current NMC records. A university affiliation listing alone is not treated as proof of current NMC recognition.</div>
    </section>}


    {tab === "facilities" && <section style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <div><h2 style={{ margin: 0, fontSize: 18 }}>Hospitals and owner / management contacts</h2><p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 12 }}>{totalFacilities.toLocaleString("en-IN")} private hospitals with reported capacity of 50+ beds · reception and owner contacts are stored separately</p></div>
        <button style={secondaryButton} onClick={loadFacilities}>Refresh</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10, marginBottom: 14 }}>
        <div><Label>Hospital name</Label><input style={input} value={tabFilters.facilities?.search || ""} onChange={e => setFilter("facilities", "search", e.target.value)} placeholder="Search hospital"/></div>
        <div><Label>State</Label><input style={input} value={tabFilters.facilities?.state || ""} onChange={e => setFilter("facilities", "state", e.target.value)} placeholder="Any state"/></div>
        <div><Label>District</Label><input style={input} value={tabFilters.facilities?.district || ""} onChange={e => setFilter("facilities", "district", e.target.value)} placeholder="Any district"/></div>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1200 }}>
        <thead><tr>{["Hospital / facility", "Beds", "Location", "Reception / public phone", "Owner / management contact", "Direct phone", "Email", "Evidence / status"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11, whiteSpace: "nowrap" }}>{x}</th>)}</tr></thead>
        <tbody>{facilities.map(facility => {
          const owners = (facility.national_facility_contacts || []).filter(contact => ["owner", "promoter_managing_director", "managing_director", "proprietor", "chairman", "director"].includes(contact.contact_role))
          return <tr key={facility.id}>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", fontWeight: 750, minWidth: 210 }}>{facility.facility_name}<div style={{ color: "#64748b", fontSize: 11, fontWeight: 400, marginTop: 3 }}>{facility.ownership_type || "ownership unknown"}</div>{facility.website && <a href={facility.website} target="_blank" rel="noreferrer" style={{ color: "#0f766e", fontSize: 11 }}>Website</a>}</td>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", fontWeight: 700 }}>{facility.bed_capacity || "—"}<div style={{ color: "#94a3b8", fontSize: 10, fontWeight: 400 }}>{facility.bed_capacity_status || "Not recorded"}</div></td>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 180 }}>{[facility.city, facility.district, facility.state].filter(Boolean).join(", ")}<div style={{ color: "#94a3b8", fontSize: 10 }}>{facility.address || ""}</div></td>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", whiteSpace: "nowrap" }}>{facility.public_contact_phone ? <a href={`tel:${facility.public_contact_phone.replace(/[^+0-9]/g, "")}`} style={{ color: "#0f766e" }}>{facility.public_contact_phone}</a> : "Not published"}<div style={{ color: "#94a3b8", fontSize: 10 }}>{facility.contact_person_or_office || "Facility contact"}</div></td>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 180 }}>{owners.length ? owners.map(contact => <div key={contact.id}><strong>{contact.contact_name || "Name not published"}</strong><div style={{ color: "#64748b", fontSize: 11 }}>{String(contact.contact_role).replaceAll("_", " ")}</div></div>) : <span style={{ color: "#94a3b8" }}>Not publicly identified</span>}</td>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", whiteSpace: "nowrap" }}>{owners.some(x => x.contact_phone) ? owners.filter(x => x.contact_phone).map(x => <div key={x.id}><a href={`tel:${x.contact_phone.replace(/[^+0-9]/g, "")}`} style={{ color: "#0f766e" }}>{x.contact_phone}</a><div style={{ fontSize: 10, color: "#94a3b8" }}>{x.verification_status}</div></div>) : <span style={{ color: "#94a3b8" }}>Not publicly available</span>}</td>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 170 }}>{owners.filter(x => x.contact_email).map(x => <div key={x.id}>{x.contact_email}</div>)}{facility.public_contact_email && <div style={{ color: "#64748b", fontSize: 11 }}>Reception: {facility.public_contact_email}</div>}</td>
            <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", minWidth: 190 }}>{owners.map(x => <div key={x.id}><Status value={x.verification_status}/>{x.source_url && <div><a href={x.source_url} target="_blank" rel="noreferrer" style={{ color: "#0f766e", fontSize: 10 }}>Contact source</a></div>}</div>)}{!owners.length && <Status value="pending"/>}</td>
          </tr>
        })}
        {!facilities.length && <tr><td colSpan={8}><Empty title="No qualifying private hospitals recorded for this district" detail="Hospitals will appear after their public identity and source records are checked."/></td></tr>}</tbody>
      </table></div>
      <Pagination page={facilityPage} total={totalFacilities} onChange={setFacilityPage}/>
      <div style={{ color: "#64748b", fontSize: 11, marginTop: 12, lineHeight: 1.6 }}>Owner and management phone numbers are captured only when published as professional/business contacts in reliable public sources. Reception numbers remain in the facility record and are never presented as an owner's direct number. Older listings are explicitly marked outdated until reconfirmed.</div>
    </section>}

    {tab === "districts" && <section style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <div><h2 style={{ margin: 0, fontSize: 18 }}>Andhra Pradesh district coverage</h2><p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 12 }}>{totalDistricts.toLocaleString("en-IN")} district coverage records currently tracked</p></div>
        <button style={secondaryButton} onClick={loadDistricts}>Refresh coverage</button>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))", gap: 10, marginBottom: 14 }}>
        <div><Label>State</Label><input style={input} value={tabFilters.districts?.districts?.state || ""} onChange={e => setFilter("districts", "state", e.target.value)} placeholder="Any state"/></div>
        <div><Label>District</Label><input style={input} value={tabFilters.districts?.district || ""} onChange={e => setFilter("districts", "district", e.target.value)} placeholder="Any district"/></div>
        <div><Label>Doctor collection status</Label><select style={input} value={tabFilters.districts?.doctorStatus || ""} onChange={e => setFilter("districts", "doctorStatus", e.target.value)}><option value="">All statuses</option><option value="complete">Complete</option><option value="partial">Partial</option><option value="not_started">Not started</option><option value="review_needed">Review needed</option></select></div>
        <div><Label>College data status</Label><select style={input} value={tabFilters.districts?.collegeStatus || ""} onChange={e => setFilter("districts", "collegeStatus", e.target.value)}><option value="">All statuses</option><option value="complete">Complete</option><option value="partial">Partial</option><option value="not_started">Not started</option><option value="review_needed">Review needed</option></select></div>
      </div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 1050 }}>
        <thead><tr>{["State", "District", "Private doctors", "Private facilities", "MBBS colleges", "College faculty", "Private collection", "College data"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11, whiteSpace: "nowrap" }}>{x}</th>)}</tr></thead>
        <tbody>{districts.map(district => <tr key={district.id || district.state + district.district}>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{district.state}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", fontWeight: 750 }}>{district.district}<div style={{ color: "#94a3b8", fontSize: 10, marginTop: 3 }}>Medical college presence: {district.medical_college_presence || "unknown"}</div></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{Number(district.private_doctors || 0).toLocaleString("en-IN")}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{Number(district.private_facilities || 0).toLocaleString("en-IN")}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{Number(district.medical_colleges || 0).toLocaleString("en-IN")}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{Number(district.linked_college_faculty || 0).toLocaleString("en-IN")}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={district.doctor_collection_status}/></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={district.college_data_status}/></td>
        </tr>)}
        {!districts.length && <tr><td colSpan={8}><Empty title="No district coverage records" detail="Districts will appear as state-wise coverage is registered across India."/></td></tr>}</tbody>
      </table></div>
      <Pagination page={districtPage} total={totalDistricts} onChange={setDistrictPage}/>
      <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 10 }}>Private-sector doctor collection is kept separate from government medical college faculty. Districts are not marked complete until private-sector and college coverage are adequately reviewed.</div>
    </section>}

    {tab === "sources" && <section style={card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 14 }}>
        <div><h2 style={{ margin: 0, fontSize: 18 }}>Source registry</h2><p style={{ color: "#64748b", margin: "4px 0 0", fontSize: 12 }}>Track official and permitted sources before enabling collection.</p></div>
        <button style={primaryButton} onClick={() => setShowSourceForm(value => !value)}>{showSourceForm ? "Close form" : "+ Add source"}</button>
      </div>
      {showSourceForm && <form onSubmit={addSource} style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 10, padding: 14, marginBottom: 16 }}>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))", gap: 10 }}>
          <div><Label>Source name *</Label><input style={input} required value={sourceForm.source_name} onChange={e => setSourceForm({ ...sourceForm, source_name: e.target.value })}/></div>
          <div><Label>Source type *</Label><select style={input} value={sourceForm.source_type} onChange={e => setSourceForm({ ...sourceForm, source_type: e.target.value })}>{SOURCE_TYPES.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
          <div><Label>Website URL *</Label><input style={input} type="url" required value={sourceForm.base_url} onChange={e => setSourceForm({ ...sourceForm, base_url: e.target.value })} placeholder="https://..."/></div>
          <div><Label>State (if applicable)</Label><input style={input} value={sourceForm.state} onChange={e => setSourceForm({ ...sourceForm, state: e.target.value })}/></div>
          <div><Label>Access method</Label><select style={input} value={sourceForm.access_method} onChange={e => setSourceForm({ ...sourceForm, access_method: e.target.value })}>{ACCESS_METHODS.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
          <div><Label>Collection notes</Label><input style={input} value={sourceForm.collection_notes} onChange={e => setSourceForm({ ...sourceForm, collection_notes: e.target.value })} placeholder="Terms, restrictions, notes"/></div>
        </div>
        <div style={{ display: "flex", justifyContent: "end", marginTop: 12 }}><button style={primaryButton} disabled={saving}>{saving ? "Saving..." : "Save source as Planned"}</button></div>
      </form>}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10, marginBottom: 14 }}>
        <div><Label>Source name</Label><input style={input} value={tabFilters.sources?.search || ""} onChange={e => setFilter("sources", "search", e.target.value)} placeholder="Search source"/></div>
        <div><Label>State</Label><input style={input} value={tabFilters.sources?.state || ""} onChange={e => setFilter("sources", "state", e.target.value)} placeholder="Any state"/></div>
        <div><Label>Source type</Label><select style={input} value={tabFilters.sources?.sourceType || ""} onChange={e => setFilter("sources", "sourceType", e.target.value)}><option value="">All types</option>{SOURCE_TYPES.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
        <div><Label>Access method</Label><select style={input} value={tabFilters.sources?.accessMethod || ""} onChange={e => setFilter("sources", "accessMethod", e.target.value)}><option value="">All methods</option>{ACCESS_METHODS.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></div>
        <div><Label>Collection status</Label><select style={input} value={tabFilters.sources?.status || ""} onChange={e => setFilter("sources", "status", e.target.value)}><option value="">All statuses</option><option value="planned">Planned</option><option value="active">Active</option><option value="paused">Paused</option><option value="failed">Failed</option></select></div>
      </div>
      <div style={{ color: "#64748b", fontSize: 12, marginBottom: 10 }}>{totalSources.toLocaleString("en-IN")} registered sources</div>
      <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 850 }}>
        <thead><tr>{["Source", "Type", "Coverage", "Access method", "Status", "Last checked"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11 }}>{x}</th>)}</tr></thead>
        <tbody>{sources.map(source => <tr key={source.id}>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><div style={{ fontWeight: 750 }}>{source.source_name}</div><a href={source.base_url} target="_blank" rel="noreferrer" style={{ color: "#0f766e", fontSize: 11 }}>{source.base_url}</a></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{String(source.source_type).replaceAll("_", " ")}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{source.state || "All India"}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{String(source.access_method).replaceAll("_", " ")}</td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={source.collection_status}/></td>
          <td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{source.last_checked_at ? new Date(source.last_checked_at).toLocaleDateString("en-IN") : "Not checked"}</td>
        </tr>)}
        {!sources.length && <tr><td colSpan={6}><Empty title="No sources registered" detail="Add official and permitted source websites to start building the collection plan."/></td></tr>}</tbody>
      </table></div>
      <Pagination page={sourcePage} total={totalSources} onChange={setSourcePage}/>
    </section>}

    {tab === "jobs" && <section style={card}>
      <h2 style={{ margin: "0 0 5px", fontSize: 18 }}>Collection jobs</h2>
      <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 16px" }}>Queue history, processing counts and source errors.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(160px,1fr))", gap: 10, marginBottom: 14 }}>
        <div><Label>State</Label><input style={input} value={tabFilters.jobs?.state || ""} onChange={e => setFilter("jobs", "state", e.target.value)} placeholder="Any state"/></div>
        <div><Label>Job type</Label><input style={input} value={tabFilters.jobs?.jobType || ""} onChange={e => setFilter("jobs", "jobType", e.target.value)} placeholder="Any job type"/></div>
        <div><Label>Speciality</Label><input style={input} value={tabFilters.jobs?.speciality || ""} onChange={e => setFilter("jobs", "speciality", e.target.value)} placeholder="Any speciality"/></div>
        <div><Label>Status</Label><select style={input} value={tabFilters.jobs?.status || ""} onChange={e => setFilter("jobs", "status", e.target.value)}><option value="">All statuses</option><option value="queued">Queued</option><option value="running">Running</option><option value="completed">Completed</option><option value="failed">Failed</option></select></div>
      </div>
      <div style={{ color: "#64748b", fontSize: 12, marginBottom: 10 }}>{totalJobs.toLocaleString("en-IN")} collection jobs</div>
      {jobs.length ? <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 900 }}>
        <thead><tr>{["Created", "Source", "Job", "Coverage", "Status", "Found", "Processed", "Duplicates", "Attempts"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11 }}>{x}</th>)}</tr></thead>
        <tbody>{jobs.map(job => <tr key={job.id}><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{new Date(job.created_at).toLocaleString("en-IN")}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.national_doctor_sources?.source_name || "—"}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.job_type}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{[job.state || "All India", job.speciality || "All specialities"].join(" · ")}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={job.status}/></td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.records_found}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.records_processed}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.duplicates_found}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{job.attempts}</td></tr>)}</tbody>
      </table></div> : <Empty title="No collection jobs yet" detail="Jobs will be created after source-specific collection adapters and the background worker are configured."/>}
      <Pagination page={jobPage} total={totalJobs} onChange={setJobPage}/>
      <div style={{ background: "#fffbeb", border: "1px solid #fde68a", borderRadius: 9, padding: 12, marginTop: 14, color: "#92400e", fontSize: 12 }}>Continuous scheduling is not activated yet. This dashboard will show real job activity once the collection worker is installed and its permitted source adapters are enabled.</div>
    </section>}

    {tab === "review" && <section style={card}>
      <h2 style={{ margin: "0 0 5px", fontSize: 18 }}>Verification queue</h2>
      <p style={{ color: "#64748b", fontSize: 12, margin: "0 0 16px" }}>Identity conflicts, uncertain matches and facts awaiting human review.</p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 10, marginBottom: 14 }}>
        <div><Label>Review status</Label><select style={input} value={tabFilters.review?.status || ""} onChange={e => setFilter("review", "status", e.target.value)}><option value="">All statuses</option><option value="pending">Pending</option><option value="in_review">In review</option><option value="resolved">Resolved</option><option value="rejected">Rejected</option></select></div>
        <div><Label>Review type</Label><input style={input} value={tabFilters.review?.reviewType || ""} onChange={e => setFilter("review", "reviewType", e.target.value)} placeholder="Any review type"/></div>
        <div><Label>Reason contains</Label><input style={input} value={tabFilters.review?.search || ""} onChange={e => setFilter("review", "search", e.target.value)} placeholder="Search reason"/></div>
      </div>
      <div style={{ color: "#64748b", fontSize: 12, marginBottom: 10 }}>{totalReviews.toLocaleString("en-IN")} verification records</div>
      {reviews.length ? <div style={{ overflowX: "auto" }}><table style={{ width: "100%", borderCollapse: "collapse", minWidth: 750 }}>
        <thead><tr>{["Doctor", "Speciality", "Location", "Review type", "Reason", "Status", "Created"].map(x => <th key={x} style={{ textAlign: "left", padding: 10, borderBottom: "1px solid #e2e8f0", color: "#64748b", fontSize: 11 }}>{x}</th>)}</tr></thead>
        <tbody>{reviews.map(item => <tr key={item.id}><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9", fontWeight: 750 }}>{item.national_doctors?.full_name || "Unmatched record"}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{item.national_doctors?.primary_specialty || "—"}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{[item.national_doctors?.city, item.national_doctors?.state].filter(Boolean).join(", ") || "—"}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{item.review_type}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{item.reason}</td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}><Status value={item.status}/></td><td style={{ padding: 10, borderBottom: "1px solid #f1f5f9" }}>{new Date(item.created_at).toLocaleDateString("en-IN")}</td></tr>)}</tbody>
      </table></div> : <Empty title="No records awaiting review" detail="Potential duplicates and uncertain records will appear here instead of being merged automatically."/>}
      <Pagination page={reviewPage} total={totalReviews} onChange={setReviewPage}/>
    </section>}

    <footer style={{ color: "#94a3b8", fontSize: 11, marginTop: 18 }}>Internal Medpact data system · Public professional information only · Source evidence and verification status must be retained for every imported fact.</footer>
  </main>
}
