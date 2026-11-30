"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { supabase } from "../../lib/supabase"

const CATEGORIES = [
  { value: "hospital", label: "Hospital follow-up" },
  { value: "doctor", label: "Doctor follow-up" },
  { value: "invoice", label: "Invoice follow-up" },
]

const styles = {
  card: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: 18 },
  input: { width: "100%", boxSizing: "border-box", padding: "11px 12px", border: "1px solid #cbd5e1", borderRadius: 8, fontSize: 14 },
  label: { display: "block", fontSize: 13, fontWeight: 700, marginBottom: 6, color: "#334155" },
  button: { border: 0, borderRadius: 8, padding: "10px 15px", background: "#087e8b", color: "white", fontWeight: 700, cursor: "pointer" },
}

function localInputDate(date) {
  if (!date) return ""
  const d = new Date(date)
  const offset = d.getTimezoneOffset()
  return new Date(d.getTime() - offset * 60000).toISOString().slice(0, 16)
}

function formatDate(value) {
  if (!value) return "No reminder set"
  return new Date(value).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })
}

export default function FollowupsPage() {
  const [items, setItems] = useState([])
  const [category, setCategory] = useState("hospital")
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [reminder, setReminder] = useState("")
  const [user, setUser] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState("")
  const [filter, setFilter] = useState("all")
  const [activityFor, setActivityFor] = useState(null)
  const [activity, setActivity] = useState([])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const { data, error } = await supabase
        .from("followups")
        .select("*")
        .order("reminder_at", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false })
      if (error) throw error
      setItems(data || [])
      setError("")
    } catch (e) { setError(e.message || "Unable to load follow-ups") } finally { setLoading(false) }
  }, [])

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem("medpact_user") || "null")
      setUser(String(stored?.username || "").trim())
    } catch { setUser("") }
    load()
  }, [load])

  const now = new Date()
  const dueToday = items.filter(x => x.status === "pending" && x.reminder_at && new Date(x.reminder_at).toDateString() === now.toDateString()).length
  const overdue = items.filter(x => x.status === "pending" && x.reminder_at && new Date(x.reminder_at) < now && new Date(x.reminder_at).toDateString() !== now.toDateString()).length
  const upcoming = items.filter(x => x.status === "pending" && x.reminder_at && new Date(x.reminder_at) > now).length

  const visibleItems = useMemo(() => items.filter(x => {
    if (filter === "all") return true
    if (filter === "pending") return x.status === "pending"
    if (filter === "completed") return x.status === "completed"
    if (["hospital", "doctor", "invoice"].includes(filter)) return x.category === filter
    if (filter === "overdue") return x.status === "pending" && x.reminder_at && new Date(x.reminder_at) < new Date() && new Date(x.reminder_at).toDateString() !== new Date().toDateString()
    if (filter === "today") return x.status === "pending" && x.reminder_at && new Date(x.reminder_at).toDateString() === new Date().toDateString()
    return true
  }), [items, filter])

  async function addFollowup(e) {
    e.preventDefault()
    if (!user) { setError("Could not identify the logged-in dashboard user. Please log in again."); return }
    if (!title.trim()) { setError("Please enter a description."); return }
    setSaving(true); setError("")
    try {
      const { data: created, error: insertError } = await supabase
        .from("followups")
        .insert({
          category,
          title: title.trim(),
          description: description.trim() || null,
          reminder_at: reminder ? new Date(reminder).toISOString() : null,
          created_by: user,
        })
        .select("id")
        .single()
      if (insertError) throw insertError
      const { error: historyError } = await supabase.from("followup_activity").insert({
        followup_id: created.id,
        action: "Created",
        details: "Follow-up entry created",
        performed_by: user,
      })
      if (historyError) throw historyError
      setTitle(""); setDescription(""); setReminder(""); setCategory("hospital")
      await load()
    } catch (e) { setError(e.message) } finally { setSaving(false) }
  }

  async function updateItem(item, changes) {
    try {
      const updatePayload = { ...changes, updated_by: user, updated_at: new Date().toISOString() }
      const { error: updateError } = await supabase.from("followups").update(updatePayload).eq("id", item.id)
      if (updateError) throw updateError
      const action = changes.status ? (changes.status === "completed" ? "Completed" : "Reopened") : "Reminder rescheduled"
      const details = changes.reminder_at !== undefined
        ? (changes.reminder_at ? `Reminder changed to ${formatDate(changes.reminder_at)}` : "Reminder removed")
        : `Status changed to ${changes.status}`
      const { error: historyError } = await supabase.from("followup_activity").insert({
        followup_id: item.id,
        action,
        details,
        performed_by: user || "Unknown",
      })
      if (historyError) throw historyError
      await load()
    } catch (e) { setError(e.message) }
  }

  async function showActivity(item) {
    setActivityFor(item)
    try {
      const { data, error } = await supabase
        .from("followup_activity")
        .select("*")
        .eq("followup_id", item.id)
        .order("created_at", { ascending: false })
      if (error) throw error
      setActivity(data || [])
    } catch (e) { setError(e.message); setActivity([]) }
  }

  return (
    <main style={{ maxWidth: 1180, margin: "0 auto", color: "#0f172a" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 22 }}>
        <div><h1 style={{ margin: 0, fontSize: 28 }}>Follow-ups</h1><p style={{ color: "#64748b", margin: "7px 0 0" }}>Shared reminders for hospital, doctor and invoice discussions.</p></div>
        <button onClick={load} style={{ ...styles.button, background: "#334155" }}>↻ Refresh</button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(150px,1fr))", gap: 12, marginBottom: 22 }}>
        {[ ["Due today", dueToday, "today"], ["Overdue", overdue, "overdue"], ["Upcoming", upcoming, "pending"] ].map(([label, count, key]) => <button key={label} onClick={() => setFilter(key)} style={{ ...styles.card, textAlign: "left", cursor: "pointer" }}><div style={{ color: "#64748b", fontSize: 13 }}>{label}</div><div style={{ fontSize: 27, fontWeight: 800, marginTop: 5 }}>{count}</div></button>)}
      </div>

      <section style={{ ...styles.card, marginBottom: 22 }}>
        <h2 style={{ margin: "0 0 16px", fontSize: 19 }}>Add a follow-up</h2>
        <form onSubmit={addFollowup} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(220px,1fr))", gap: 14 }}>
          <div><label style={styles.label}>Follow-up type</label><select value={category} onChange={e => setCategory(e.target.value)} style={styles.input}>{CATEGORIES.map(c => <option key={c.value} value={c.value}>{c.label}</option>)}</select></div>
          <div style={{ gridColumn: "span 2", minWidth: 0 }}><label style={styles.label}>Description</label><input value={title} onChange={e => setTitle(e.target.value)} placeholder={category === "invoice" ? "Invoice to be generated for XXX Hospital next month" : category === "hospital" ? "Hospital name and discussion / requirement" : "Doctor name and availability / job-change details"} style={styles.input} required /></div>
          <div><label style={styles.label}>Reminder date & time</label><input type="datetime-local" value={reminder} onChange={e => setReminder(e.target.value)} style={styles.input} /></div>
          <div><label style={styles.label}>Additional notes (optional)</label><input value={description} onChange={e => setDescription(e.target.value)} placeholder="Any extra details" style={styles.input} /></div>
          <div style={{ display: "flex", alignItems: "end" }}><button disabled={saving} type="submit" style={{ ...styles.button, opacity: saving ? 0.6 : 1 }}>{saving ? "Saving…" : "+ Save follow-up"}</button></div>
        </form>
        {error && <p style={{ color: "#b91c1c", marginBottom: 0 }}>{error}</p>}
      </section>

      <section style={styles.card}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap", marginBottom: 16 }}><h2 style={{ margin: 0, fontSize: 19 }}>All follow-ups</h2><select value={filter} onChange={e => setFilter(e.target.value)} style={{ ...styles.input, width: "auto", minWidth: 175 }}><option value="all">All entries</option><option value="pending">Pending</option><option value="completed">Completed</option><option value="hospital">Hospital</option><option value="doctor">Doctor</option><option value="invoice">Invoice</option><option value="today">Due today</option><option value="overdue">Overdue</option></select></div>
        {loading ? <p>Loading follow-ups…</p> : visibleItems.length === 0 ? <p style={{ color: "#64748b" }}>No follow-ups found.</p> : <div style={{ display: "grid", gap: 12 }}>
          {visibleItems.map(item => {
            const isOverdue = item.status === "pending" && item.reminder_at && new Date(item.reminder_at) < new Date() && new Date(item.reminder_at).toDateString() !== new Date().toDateString()
            return <article key={item.id} style={{ border: "1px solid #e2e8f0", borderRadius: 10, padding: 15, background: item.status === "completed" ? "#f8fafc" : "#fff" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", gap: 12, flexWrap: "wrap" }}>
                <div style={{ minWidth: 0, flex: 1 }}><div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 7 }}><span style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", color: "#0f766e", background: "#ccfbf1", padding: "4px 7px", borderRadius: 5 }}>{item.category}</span><span style={{ fontSize: 11, color: isOverdue ? "#b91c1c" : "#64748b", fontWeight: 700 }}>{isOverdue ? "OVERDUE" : item.status.toUpperCase()}</span></div><div style={{ fontWeight: 700, lineHeight: 1.5 }}>{item.title}</div>{item.description && <p style={{ color: "#64748b", margin: "5px 0", fontSize: 13 }}>{item.description}</p>}<div style={{ color: "#64748b", fontSize: 12, marginTop: 8 }}>Reminder: {formatDate(item.reminder_at)} · Created by {item.created_by}</div>{item.updated_by && <div style={{ color: "#94a3b8", fontSize: 11, marginTop: 3 }}>Last updated by {item.updated_by}</div>}</div>
                <div style={{ display: "flex", gap: 7, flexWrap: "wrap" }}>
                  <button onClick={() => updateItem(item, { status: item.status === "completed" ? "pending" : "completed" })} style={{ ...styles.button, background: item.status === "completed" ? "#64748b" : "#15803d", fontSize: 12 }}>{item.status === "completed" ? "Reopen" : "Complete"}</button>
                  <button onClick={() => { const v = prompt("Enter new reminder date and time (YYYY-MM-DDTHH:MM)", localInputDate(item.reminder_at)); if (v !== null) updateItem(item, { reminder_at: v ? new Date(v).toISOString() : null }) }} style={{ ...styles.button, background: "#475569", fontSize: 12 }}>Reschedule</button>
                  <button onClick={() => showActivity(item)} style={{ ...styles.button, background: "#e2e8f0", color: "#334155", fontSize: 12 }}>History</button>
                </div>
              </div>
            </article>
          })}
        </div>}
      </section>

      {activityFor && <div onClick={() => setActivityFor(null)} style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,.45)", zIndex: 100, display: "flex", justifyContent: "center", alignItems: "center", padding: 18 }}><div onClick={e => e.stopPropagation()} style={{ background: "white", borderRadius: 12, padding: 22, width: "min(560px,100%)", maxHeight: "80vh", overflow: "auto" }}><div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}><h3 style={{ marginTop: 0 }}>Follow-up history</h3><button onClick={() => setActivityFor(null)} style={{ border: 0, background: "transparent", fontSize: 22, cursor: "pointer" }}>×</button></div><p style={{ color: "#475569" }}>{activityFor.title}</p>{activity.length ? activity.map(a => <div key={a.id} style={{ borderTop: "1px solid #e2e8f0", padding: "10px 0", fontSize: 13 }}><strong>{a.action}</strong> — {a.details}<div style={{ color: "#64748b", marginTop: 4 }}>{a.performed_by} · {formatDate(a.created_at)}</div></div>) : <p style={{ color: "#64748b" }}>No history available.</p>}</div></div>}
    </main>
  )
}
